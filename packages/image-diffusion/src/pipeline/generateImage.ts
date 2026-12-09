import type { DiffusionSession } from "#src/models/DiffusionSession";
import type { GeneratedImage } from "#src/models/GeneratedImage";
import type { GenerateImageOptions } from "#src/models/GenerateImageOptions";
import type { SolverPrevious } from "#src/sampler/stepDpmSolverPlusPlus2m";

import { IMAGE_SIZE_STEP, LATENT_CHANNELS, LATENT_DOWNSCALE, MAX_PROMPT_TOKENS, PROMPT_PREFIX } from "#src/constants";
import { PromptTooLongError } from "#src/models/PromptTooLongError";
import { getFloat32Tensor } from "#src/pipeline/getFloat32Tensor";
import { mixPictureWithNoise } from "#src/pipeline/mixPictureWithNoise";
import { toEncoderInput } from "#src/pipeline/toEncoderInput";
import { toRgbaPixels } from "#src/pipeline/toRgbaPixels";
import { createSeededNoise } from "#src/sampler/createSeededNoise";
import { getLinearQuadraticSigmas } from "#src/sampler/getLinearQuadraticSigmas";
import { getStartingStep } from "#src/sampler/getStartingStep";
import { stepDpmSolverPlusPlus2m } from "#src/sampler/stepDpmSolverPlusPlus2m";
import { SessionTensor } from "#src/services/SessionTensor";
import { InvalidOperationError, Operation, takeOne } from "@esposter/shared";
import { Tensor } from "onnxruntime-common";

// Each prompt is encoded once, the denoiser runs twice per step (once for the prompt, once for the negative prompt),
// And the decoder runs once on the final latent
const encodePrompt = async (textEncoder: DiffusionSession, ids: number[]): Promise<Tensor> => {
  const encoded = await textEncoder.run({
    [SessionTensor.InputIds]: new Tensor("int64", BigInt64Array.from(ids, BigInt), [1, ids.length]),
    [SessionTensor.AttentionMask]: new Tensor(
      "int64",
      BigInt64Array.from(ids, () => 1n),
      [1, ids.length],
    ),
  });
  return takeOne(encoded, SessionTensor.PromptEmbeds);
};
// A picture is encoded once into the latent the sampler's flow runs over, at the image's size
const encodePicture = async (
  encoder: DiffusionSession,
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
): Promise<Float32Array> => {
  const encoded = await encoder.run({ [SessionTensor.Image]: toEncoderInput(pixels, width, height) });
  return getFloat32Tensor(takeOne(encoded, SessionTensor.Latent), SessionTensor.Latent);
};

export const generateImage = async (options: GenerateImageOptions): Promise<GeneratedImage> => {
  const {
    guidanceScale,
    height,
    negativePrompt,
    onProgress,
    picture,
    prompt,
    seed,
    sessions,
    signal,
    steps,
    tokenize,
    width,
  } = options;
  if (height % IMAGE_SIZE_STEP !== 0 || width % IMAGE_SIZE_STEP !== 0)
    throw new InvalidOperationError(
      Operation.Create,
      generateImage.name,
      `each side of an image is a multiple of ${IMAGE_SIZE_STEP}`,
    );

  const promptIds = tokenize(PROMPT_PREFIX + prompt);
  // The negative prompt carries the same prefix. The reference workflow's negative node reads "generate images"
  // Where its positive node reads "generate anime images", and the prefix kept here is the positive node's, for both
  const negativeIds = tokenize(PROMPT_PREFIX + negativePrompt);
  // A prompt past the encoder's length is refused before any encoder runs, rather than the end of it being dropped
  if (promptIds.length > MAX_PROMPT_TOKENS) throw new PromptTooLongError(false);
  if (negativeIds.length > MAX_PROMPT_TOKENS) throw new PromptTooLongError(true);
  const promptEmbeds = await encodePrompt(sessions.textEncoder, promptIds);
  const negativeEmbeds = await encodePrompt(sessions.textEncoder, negativeIds);
  const latentDimensions = [1, LATENT_CHANNELS, height / LATENT_DOWNSCALE, width / LATENT_DOWNSCALE];
  const latentLength = latentDimensions.reduce((product, dimension) => product * dimension, 1);
  const sigmas = getLinearQuadraticSigmas(steps);
  const denoise = async (latent: Float32Array, timestep: number, promptEmbeddings: Tensor): Promise<Float32Array> => {
    const denoised = await sessions.denoiser.run({
      [SessionTensor.Latent]: new Tensor("float32", latent, latentDimensions),
      [SessionTensor.PromptEmbeds]: promptEmbeddings,
      [SessionTensor.Timestep]: new Tensor("float32", Float32Array.of(timestep), [1]),
    });
    return getFloat32Tensor(takeOne(denoised, SessionTensor.Velocity), SessionTensor.Velocity);
  };

  // Without a picture the steps run from the seed's noise. With one, the steps before the picture's starting step are
  // skipped, and the picture's latent is mixed with the seed's noise at the schedule's level for that step. A picture
  // starting at the first step mixes in nothing but the noise, so its encoder run is skipped
  const noise = createSeededNoise(seed, latentLength);
  const startingStep = picture === undefined ? 0 : getStartingStep(steps, picture.strength);
  let latent = noise;
  if (picture !== undefined && startingStep > 0) {
    signal?.throwIfAborted();
    const pictureLatent = await encodePicture(sessions.encoder, picture.pixels, width, height);
    latent = mixPictureWithNoise(pictureLatent, noise, takeOne(sigmas, startingStep));
  }
  let previous: SolverPrevious | undefined;
  for (let step = startingStep; step < steps; step++) {
    signal?.throwIfAborted();
    const sigma = takeOne(sigmas, step);
    const nextSigma = takeOne(sigmas, step + 1);
    // Each step's latent is the one the step before it produced, so the steps run in order and cannot be overlapped
    const timestep = 1 - sigma;
    const conditional = await denoise(latent, timestep, promptEmbeds);
    const velocity = applyGuidance(conditional, await denoise(latent, timestep, negativeEmbeds), guidanceScale);
    const stepped = stepDpmSolverPlusPlus2m(latent, velocity, sigma, nextSigma, previous);
    latent = stepped.latent;
    previous = stepped.previous;
    onProgress?.(step + 1 - startingStep, steps - startingStep);
  }
  // A generation cancelled during its last step produces no image, as one cancelled before any later step does
  signal?.throwIfAborted();
  const decoded = await sessions.decoder.run({
    [SessionTensor.Latent]: new Tensor("float32", latent, latentDimensions),
  });
  // And one cancelled while it decodes, since the decoder's one run cannot be stopped part way
  signal?.throwIfAborted();
  const image = getFloat32Tensor(takeOne(decoded, SessionTensor.Image), SessionTensor.Image);
  return { height, pixels: toRgbaPixels(image, width, height), width };
};
// Classifier-free guidance: the unconditional velocity pushed toward the conditional one by the guidance scale
const applyGuidance = (conditional: Float32Array, unconditional: Float32Array, guidanceScale: number): Float32Array =>
  conditional.map((value, index) => {
    const unconditionalValue = takeOne(unconditional, index);
    return unconditionalValue + guidanceScale * (value - unconditionalValue);
  });
