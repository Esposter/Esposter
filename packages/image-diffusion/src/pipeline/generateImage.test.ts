import type { DiffusionSession } from "#src/models/DiffusionSession";

import { LATENT_CHANNELS, LATENT_DOWNSCALE } from "#src/constants";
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
  // An eight-pixel image's latent is one position square, sixteen channels deep
  const IMAGE_SIZE = 8;
  const LATENT_DIMENSIONS = [1, LATENT_CHANNELS, IMAGE_SIZE / LATENT_DOWNSCALE, IMAGE_SIZE / LATENT_DOWNSCALE];
  const STEPS = 8;
  const PROMPT = "a";
  const CANCEL_AT_CALL = 3;
  const createVelocity = (): Tensor => new Tensor("float32", new Float32Array(LATENT_CHANNELS), LATENT_DIMENSIONS);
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

  test.each([CANCEL_AT_CALL, STEPS])(
    "cancelling during denoiser call %s produces no image and decodes nothing",
    async (cancelAt) => {
      expect.hasAssertions();

      const controller = new AbortController();
      let calls = 0;
      const denoiser = createSession(() => {
        calls += 1;
        if (calls === cancelAt) controller.abort();
        return Promise.resolve({ velocity: createVelocity() });
      });

      await expect(
        generateImage({ ...options, sessions: { decoder, denoiser, textEncoder }, signal: controller.signal }),
      ).rejects.toThrowErrorMatchingInlineSnapshot(`[AbortError: This operation was aborted]`);
      expect(denoiser.run).toHaveBeenCalledTimes(cancelAt);
      expect(decoder.run).not.toHaveBeenCalled();
    },
  );
});
