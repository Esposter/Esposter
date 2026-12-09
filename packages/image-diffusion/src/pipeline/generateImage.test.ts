import type { DiffusionSession } from "#src/models/DiffusionSession";

import {
  GUIDANCE_SCALE,
  GUIDANCE_STEP_FRACTION,
  IMAGE_SIZE_STEP,
  LATENT_CHANNELS,
  LATENT_DOWNSCALE,
  MAX_PROMPT_TOKENS,
  PROMPT_PREFIX,
} from "#src/constants";
import { generateImage } from "#src/pipeline/generateImage";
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
  const STEPS = 8;
  // The steps the guidance covers, each of which calls the denoiser once more for the negative prompt
  const GUIDED_STEPS = STEPS * GUIDANCE_STEP_FRACTION;
  const DENOISER_CALLS = STEPS + GUIDED_STEPS;
  const CANCEL_AT_CALL = 2;
  const PROMPT = "a";
  const NEGATIVE_PROMPT = "b";
  const createVelocity = (): Tensor =>
    new Tensor("float32", new Float32Array(LATENT_CHANNELS * (IMAGE_SIZE / LATENT_DOWNSCALE) ** 2), LATENT_DIMENSIONS);
  const textEncoder = createSession(() => Promise.resolve({ prompt_embeds: createPromptEmbeds() }));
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
        sessions: { decoder: cancellingDecoder, denoiser, textEncoder },
        signal: controller.signal,
      }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[AbortError: This operation was aborted]`);
  });

  test("a prompt becomes an image", async () => {
    expect.hasAssertions();

    const denoiser = createSession(() => Promise.resolve({ velocity: createVelocity() }));

    const image = await generateImage({ ...options, sessions: { decoder, denoiser, textEncoder } });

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

    const ANIME_TAGS = "1girl, long hair, cherry blossoms";
    const tokenizeTags = vi.fn<(prompt: string) => number[]>(() => [0]);
    const animeTextEncoder = createSession(() => Promise.resolve({ prompt_embeds: createPromptEmbeds() }));
    const animeDenoiser = createSession(() => Promise.resolve({ velocity: createVelocity() }));
    const animeDecoder = createSession(() => Promise.resolve({ image: createImage(IMAGE_SIZE) }));

    await generateImage({
      ...options,
      prompt: ANIME_TAGS,
      sessions: { decoder: animeDecoder, denoiser: animeDenoiser, textEncoder: animeTextEncoder },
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
        sessions: { decoder: cancelDecoder, denoiser, textEncoder: cancelTextEncoder },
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

  test("a prompt of the token limit is generated", async () => {
    expect.hasAssertions();

    const denoiser = createSession(() => Promise.resolve({ velocity: createVelocity() }));

    await generateImage({
      ...options,
      sessions: { decoder, denoiser, textEncoder },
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
        sessions: { decoder, denoiser, textEncoder: encoder },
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
        sessions: { decoder, denoiser, textEncoder: encoder },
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
        sessions: { decoder: textEncoder, denoiser: textEncoder, textEncoder },
      }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Create, name: generateImage, each side of an image is a multiple of 16]`,
    );
  });
});
