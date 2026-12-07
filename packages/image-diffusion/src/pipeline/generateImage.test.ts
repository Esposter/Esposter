import type { DiffusionSession } from "#src/models/DiffusionSession";

import { IMAGE_SIZE_STEP, LATENT_CHANNELS, LATENT_DOWNSCALE } from "#src/constants";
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
  const PROMPT = "a";
  const CANCEL_AT_CALL = 3;
  const createVelocity = (): Tensor =>
    new Tensor("float32", new Float32Array(LATENT_CHANNELS * (IMAGE_SIZE / LATENT_DOWNSCALE) ** 2), LATENT_DIMENSIONS);
  const textEncoder = createSession(() => Promise.resolve({ prompt_embeds: createPromptEmbeds() }));
  const decoder = createSession(() => Promise.resolve({ image: createImage(IMAGE_SIZE) }));
  const options = {
    denoiserFeeds: {},
    height: IMAGE_SIZE,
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

    expect(textEncoder.run).toHaveBeenCalledTimes(1);
    expect(denoiser.run).toHaveBeenCalledTimes(STEPS);
    expect(decoder.run).toHaveBeenCalledTimes(1);
    expect(image).toStrictEqual({
      height: IMAGE_SIZE,
      pixels: Uint8ClampedArray.from({ length: IMAGE_SIZE * IMAGE_SIZE * 4 }, (_value, index) =>
        index % 4 === 3 ? 255 : 0,
      ),
      width: IMAGE_SIZE,
    });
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

    await expectCancelledDuringCall(CANCEL_AT_CALL);
  });

  test("cancelling during the last step produces no image and decodes nothing", async () => {
    expect.hasAssertions();

    await expectCancelledDuringCall(STEPS);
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
