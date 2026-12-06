import type { GeneratedImage } from "#src/models/GeneratedImage";
import type { GenerateImageOptions } from "#src/models/GenerateImageOptions";

import { FLOW_MATCHING_SHIFT, IMAGE_SIZE_STEP, LATENT_CHANNELS, LATENT_DOWNSCALE } from "#src/constants";
import { SessionTensor } from "#src/models/SessionTensor";
import { getFloat32Tensor } from "#src/pipeline/getFloat32Tensor";
import { toRgbaPixels } from "#src/pipeline/toRgbaPixels";
import { createSeededNoise } from "#src/sampler/createSeededNoise";
import { getFlowMatchingSigmas } from "#src/sampler/getFlowMatchingSigmas";
import { InvalidOperationError, Operation, takeOne } from "@esposter/shared";
import { Tensor } from "onnxruntime-common";

// The text encoder runs once, the denoiser once per step with no guidance, and the decoder once on the final latent
export const generateImage = async (options: GenerateImageOptions): Promise<GeneratedImage> => {
  const { denoiserFeeds, height, onProgress, prompt, seed, sessions, signal, steps, tokenize, width } = options;
  if (height % IMAGE_SIZE_STEP !== 0 || width % IMAGE_SIZE_STEP !== 0)
    throw new InvalidOperationError(
      Operation.Create,
      generateImage.name,
      `each side of an image is a multiple of ${IMAGE_SIZE_STEP}`,
    );

  const tokenIds = tokenize(prompt);
  const encoded = await sessions.textEncoder.run({
    [SessionTensor.InputIds]: new Tensor("int64", BigInt64Array.from(tokenIds, BigInt), [1, tokenIds.length]),
    [SessionTensor.AttentionMask]: new Tensor(
      "int64",
      BigInt64Array.from(tokenIds, () => 1n),
      [1, tokenIds.length],
    ),
  });
  const promptEmbeds = takeOne(encoded, SessionTensor.PromptEmbeds);

  const latentDimensions = [1, LATENT_CHANNELS, height / LATENT_DOWNSCALE, width / LATENT_DOWNSCALE];
  const latentLength = latentDimensions.reduce((product, dimension) => product * dimension, 1);
  const sigmas = getFlowMatchingSigmas(steps, FLOW_MATCHING_SHIFT);
  let latent = createSeededNoise(seed, latentLength);
  for (let step = 0; step < steps; step++) {
    signal?.throwIfAborted();
    const sigma = takeOne(sigmas, step);
    const nextSigma = takeOne(sigmas, step + 1);
    // Each step's latent is the one the step before it produced, so the steps run in order and cannot be overlapped
    const denoised = await sessions.denoiser.run({
      ...denoiserFeeds,
      [SessionTensor.Latent]: new Tensor("float32", latent, latentDimensions),
      [SessionTensor.PromptEmbeds]: promptEmbeds,
      [SessionTensor.Timestep]: new Tensor("float32", Float32Array.of(1 - sigma), [1]),
    });
    const velocity = getFloat32Tensor(takeOne(denoised, SessionTensor.Velocity), SessionTensor.Velocity);
    latent = latent.map((value, index) => value + (nextSigma - sigma) * takeOne(velocity, index));
    onProgress?.(step + 1, steps);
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
