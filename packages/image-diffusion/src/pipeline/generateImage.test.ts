import type { DiffusionSession } from "#src/models/DiffusionSession";

import {
  GUIDANCE_SCALE,
  IMAGE_SIZE_STEP,
  LATENT_CHANNELS,
  LATENT_DOWNSCALE,
  MAX_PROMPT_TOKENS,
  PROMPT_PREFIX,
} from "#src/constants";
import { generateImage } from "#src/pipeline/generateImage";
import { toEncoderInput } from "#src/pipeline/toEncoderInput";
import { createSeededNoise } from "#src/sampler/createSeededNoise";
import { getLinearQuadraticSigmas } from "#src/sampler/getLinearQuadraticSigmas";
import { getStartingStep } from "#src/sampler/getStartingStep";
import { SessionTensor } from "#src/services/SessionTensor";
import { takeOne } from "@esposter/shared";
import { Tensor } from "onnxruntime-common";
import { describe, expect, test, vi } from "vitest";

const createSession = (run: DiffusionSession["run"]): DiffusionSession => ({
  run: vi.fn<DiffusionSession["run"]>(run),
});
const createImage = (size: number): Tensor =>
  new Tensor("float32", new Float32Array(3 * size * size).fill(-1), [1, 3, size, size]);
const createPromptEmbeds = (): Tensor => new Tensor("float32", new Float32Array(1), [1, 1, 1]);
const tokenize = (): number[] => [0];

describe(generateImage, () => {
  // The smallest image's latent is two positions square, sixteen channels deep
  const IMAGE_SIZE = IMAGE_SIZE_STEP;
  const LATENT_DIMENSIONS = [1, LATENT_CHANNELS, IMAGE_SIZE / LATENT_DOWNSCALE, IMAGE_SIZE / LATENT_DOWNSCALE];
  const LATENT_LENGTH = LATENT_CHANNELS * (IMAGE_SIZE / LATENT_DOWNSCALE) ** 2;
  const STEPS = 2;
  // Guidance covers every step, each of which calls the denoiser once for the prompt and once for the negative prompt
  const DENOISER_CALLS = STEPS * 2;
  const CANCEL_AT_CALL = 2;
  const PROMPT = "a";
  const NEGATIVE_PROMPT = "b";
  const createLatent = (value: number): Tensor =>
    new Tensor("float32", new Float32Array(LATENT_LENGTH).fill(value), LATENT_DIMENSIONS);
  const createVelocity = (): Tensor =>
    new Tensor("float32", new Float32Array(LATENT_CHANNELS * (IMAGE_SIZE / LATENT_DOWNSCALE) ** 2), LATENT_DIMENSIONS);
  const textEncoder = createSession(() => Promise.resolve({ prompt_embeds: createPromptEmbeds() }));
  // A picture's encoder returns a latent of the picture's size, which the scenario below draws over
  const pictureEncoder = createSession(() => Promise.resolve({ latent: createLatent(1) }));
  const decoder = createSession(() => Promise.resolve({ image: createImage(IMAGE_SIZE) }));
  const options = {
    guidanceScale: GUIDANCE_SCALE,
    height: IMAGE_SIZE,
    negativePrompt: NEGATIVE_PROMPT,
    prompt: PROMPT,
    seed: 0,
    steps: STEPS,
    tokenize,
    width: IMAGE_SIZE,
  };

  test("a generation cancelled while it decodes produces no image", async () => {
    expect.hasAssertions();

    const controller = new AbortController();
    const denoiser = createSession(() => Promise.resolve({ velocity: createVelocity() }));
    const cancellingDecoder = createSession(() => {
      controller.abort();
      return Promise.resolve({ image: createImage(IMAGE_SIZE) });
    });

    await expect(
      generateImage({
        ...options,
        sessions: { decoder: cancellingDecoder, denoiser, encoder: pictureEncoder, textEncoder },
        signal: controller.signal,
      }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[AbortError: This operation was aborted]`);
  });

  test("a prompt becomes an image", async () => {
    expect.hasAssertions();

    const denoiser = createSession(() => Promise.resolve({ velocity: createVelocity() }));

    const image = await generateImage({
      ...options,
      sessions: { decoder, denoiser, encoder: pictureEncoder, textEncoder },
    });

    expect(textEncoder.run).toHaveBeenCalledTimes(2);
    expect(denoiser.run).toHaveBeenCalledTimes(DENOISER_CALLS);
    expect(decoder.run).toHaveBeenCalledTimes(1);
    expect(image).toStrictEqual({
      height: IMAGE_SIZE,
      pixels: Uint8ClampedArray.from({ length: IMAGE_SIZE * IMAGE_SIZE * 4 }, (_value, index) =>
        index % 4 === 3 ? 255 : 0,
      ),
      width: IMAGE_SIZE,
    });
  });

  test("an image is made by the anime model", async () => {
    expect.hasAssertions();

    const ANIME_TAGS = "b";
    const tokenizeTags = vi.fn<(prompt: string) => number[]>(() => [0]);
    const animeTextEncoder = createSession(() => Promise.resolve({ prompt_embeds: createPromptEmbeds() }));
    const animeDenoiser = createSession(() => Promise.resolve({ velocity: createVelocity() }));
    const animeDecoder = createSession(() => Promise.resolve({ image: createImage(IMAGE_SIZE) }));

    await generateImage({
      ...options,
      prompt: ANIME_TAGS,
      sessions: {
        decoder: animeDecoder,
        denoiser: animeDenoiser,
        encoder: pictureEncoder,
        textEncoder: animeTextEncoder,
      },
      tokenize: tokenizeTags,
    });

    expect(tokenizeTags).toHaveBeenCalledWith(`${PROMPT_PREFIX}${ANIME_TAGS}`);
    expect(animeDenoiser.run).toHaveBeenCalledTimes(DENOISER_CALLS);
    expect(animeDecoder.run).toHaveBeenCalledTimes(1);
  });

  // Cancelling during a denoiser call stops the generation before the next call, and nothing is decoded.
  // Each call builds its own sessions, since the shared ones above keep the calls of the test before it
  const expectCancelledDuringCall = async (cancelAt: number) => {
    const controller = new AbortController();
    let calls = 0;
    const cancelTextEncoder = createSession(() => Promise.resolve({ prompt_embeds: createPromptEmbeds() }));
    const cancelDecoder = createSession(() => Promise.resolve({ image: createImage(IMAGE_SIZE) }));
    const denoiser = createSession(() => {
      calls += 1;
      if (calls === cancelAt) controller.abort();
      return Promise.resolve({ velocity: createVelocity() });
    });

    await expect(
      generateImage({
        ...options,
        sessions: { decoder: cancelDecoder, denoiser, encoder: pictureEncoder, textEncoder: cancelTextEncoder },
        signal: controller.signal,
      }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[AbortError: This operation was aborted]`);
    expect(denoiser.run).toHaveBeenCalledTimes(cancelAt);
    expect(cancelDecoder.run).not.toHaveBeenCalled();
  };

  test("cancelling stops the generation before its next step", async () => {
    expect.hasAssertions();

    // The first step's guided calls are the first two, so cancelling in the second stops the generation after that step
    await expectCancelledDuringCall(CANCEL_AT_CALL);
  });

  test("cancelling during the last step produces no image and decodes nothing", async () => {
    expect.hasAssertions();

    await expectCancelledDuringCall(DENOISER_CALLS);
  });

  // A tokenizer whose user prompt is the given number of tokens long, its negative prompt one token
  const tokenizeToLength =
    (length: number) =>
    (text: string): number[] =>
      Array.from({ length: text.endsWith(PROMPT) ? length : 1 }, () => 0);

  test("an image is made from the visitor's picture", async () => {
    expect.hasAssertions();

    const STRENGTH = 0.5;
    const encoder = createSession(() => Promise.resolve({ latent: createLatent(1) }));
    const denoiser = createSession(() => Promise.resolve({ velocity: createVelocity() }));
    // White pixels encode to ones, so the encoder's input shows which picture it was given
    const picture = { pixels: new Uint8ClampedArray(IMAGE_SIZE * IMAGE_SIZE * 4).fill(255), strength: STRENGTH };

    await generateImage({ ...options, picture, sessions: { decoder, denoiser, encoder, textEncoder } });

    // The picture is encoded once, and the denoiser starts at the schedule's noise level for the strength. The starting
    // Latent is the picture's latent mixed with the seed's noise at that level, so only the steps from there on run
    const startingStep = getStartingStep(STEPS, STRENGTH);
    const sigma = takeOne(getLinearQuadraticSigmas(STEPS), startingStep);
    const startingLatent = Float32Array.from(
      createSeededNoise(options.seed, LATENT_LENGTH),
      (noise) => 1 - sigma + sigma * noise,
    );

    expect(encoder.run).toHaveBeenCalledExactlyOnceWith({
      [SessionTensor.Image]: toEncoderInput(picture.pixels, IMAGE_SIZE, IMAGE_SIZE),
    });
    expect(denoiser.run).toHaveBeenCalledTimes(2 * (STEPS - startingStep));
    expect(denoiser.run).toHaveBeenNthCalledWith(1, {
      [SessionTensor.Latent]: new Tensor("float32", startingLatent, LATENT_DIMENSIONS),
      [SessionTensor.PromptEmbeds]: expect.anything(),
      [SessionTensor.Timestep]: expect.anything(),
    });
    expect(decoder.run).toHaveBeenCalledTimes(1);

    // Without a picture the steps run from the seed's noise, and the encoder never runs
    const textOnlyEncoder = createSession(() => Promise.resolve({ latent: createLatent(1) }));
    const textOnlyDenoiser = createSession(() => Promise.resolve({ velocity: createVelocity() }));

    await generateImage({
      ...options,
      sessions: { decoder, denoiser: textOnlyDenoiser, encoder: textOnlyEncoder, textEncoder },
    });

    expect(textOnlyEncoder.run).not.toHaveBeenCalled();
    expect(textOnlyDenoiser.run).toHaveBeenCalledTimes(DENOISER_CALLS);
    expect(textOnlyDenoiser.run).toHaveBeenNthCalledWith(1, {
      [SessionTensor.Latent]: new Tensor("float32", createSeededNoise(options.seed, LATENT_LENGTH), LATENT_DIMENSIONS),
      [SessionTensor.PromptEmbeds]: expect.anything(),
      [SessionTensor.Timestep]: expect.anything(),
    });
  });

  // At a strength of one the picture is mixed in at a noise level of one, which keeps only the seed's noise. The start
  // Is the text-to-image one, so the encoder has nothing to contribute
  test("a picture at a strength of one starts from the seed's noise and runs no encoder", async () => {
    expect.hasAssertions();

    const encoder = createSession(() => Promise.resolve({ latent: createLatent(1) }));
    const denoiser = createSession(() => Promise.resolve({ velocity: createVelocity() }));
    const picture = { pixels: new Uint8ClampedArray(IMAGE_SIZE * IMAGE_SIZE * 4), strength: 1 };

    await generateImage({ ...options, picture, sessions: { decoder, denoiser, encoder, textEncoder } });

    expect(encoder.run).not.toHaveBeenCalled();
    expect(denoiser.run).toHaveBeenNthCalledWith(1, {
      [SessionTensor.Latent]: new Tensor("float32", createSeededNoise(options.seed, LATENT_LENGTH), LATENT_DIMENSIONS),
      [SessionTensor.PromptEmbeds]: expect.anything(),
      [SessionTensor.Timestep]: expect.anything(),
    });
  });

  test("a prompt of the token limit is generated", async () => {
    expect.hasAssertions();

    const denoiser = createSession(() => Promise.resolve({ velocity: createVelocity() }));

    await generateImage({
      ...options,
      sessions: { decoder, denoiser, encoder: pictureEncoder, textEncoder },
      tokenize: tokenizeToLength(MAX_PROMPT_TOKENS),
    });

    expect(textEncoder.run).toHaveBeenCalledTimes(2);
    expect(decoder.run).toHaveBeenCalledTimes(1);
  });

  test("a prompt one token over the limit is refused before any model runs", async () => {
    expect.hasAssertions();

    const denoiser = createSession(() => Promise.resolve({ velocity: createVelocity() }));
    const encoder = createSession(() => Promise.resolve({ prompt_embeds: createPromptEmbeds() }));

    await expect(
      generateImage({
        ...options,
        sessions: { decoder, denoiser, encoder: pictureEncoder, textEncoder: encoder },
        tokenize: tokenizeToLength(MAX_PROMPT_TOKENS + 1),
      }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `[PromptTooLongError: A prompt is over the 256 tokens the text encoder reads]`,
    );
    expect(encoder.run).not.toHaveBeenCalled();
    expect(denoiser.run).not.toHaveBeenCalled();
    expect(decoder.run).not.toHaveBeenCalled();
  });

  test("a negative prompt one token over the limit is refused, and named as the negative prompt", async () => {
    expect.hasAssertions();

    const denoiser = createSession(() => Promise.resolve({ velocity: createVelocity() }));
    const encoder = createSession(() => Promise.resolve({ prompt_embeds: createPromptEmbeds() }));

    await expect(
      generateImage({
        ...options,
        sessions: { decoder, denoiser, encoder: pictureEncoder, textEncoder: encoder },
        tokenize: (text) => Array.from({ length: text.endsWith(NEGATIVE_PROMPT) ? MAX_PROMPT_TOKENS + 1 : 1 }, () => 0),
      }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `[PromptTooLongError: A negative prompt is over the 256 tokens the text encoder reads]`,
    );
    expect(encoder.run).not.toHaveBeenCalled();
    expect(denoiser.run).not.toHaveBeenCalled();
    expect(decoder.run).not.toHaveBeenCalled();
  });

  test("refuses a side the denoiser cannot cut into patches", async () => {
    expect.hasAssertions();

    await expect(
      generateImage({
        ...options,
        height: IMAGE_SIZE + 1,
        sessions: { decoder: textEncoder, denoiser: textEncoder, encoder: pictureEncoder, textEncoder },
      }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Create, name: generateImage, each side of an image is a multiple of 16]`,
    );
  });
});
