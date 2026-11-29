import type { DiffusionSession } from "#src/models/DiffusionSession";

import { generateImage } from "#src/pipeline/generateImage";
import { Tensor } from "onnxruntime-common";
import { describe, expect, test, vi } from "vitest";

const createSession = (run: DiffusionSession["run"]): DiffusionSession => ({
  run: vi.fn<DiffusionSession["run"]>(run),
});
const createImage = (): Tensor => new Tensor("float32", new Float32Array(192).fill(-1), [1, 3, 8, 8]);
const createPromptEmbeds = (): Tensor => new Tensor("float32", new Float32Array(1), [1, 1, 1]);
const tokenize = (): number[] => [0];

describe(generateImage, () => {
  // An eight-pixel image's latent is one position square, sixteen channels deep
  const IMAGE_SIZE = 8;
  const LATENT_DIMENSIONS = [1, 16, 1, 1];
  const STEPS = 8;
  const PROMPT = "a";
  const CANCEL_AT_CALL = 3;
  const createVelocity = (): Tensor => new Tensor("float32", new Float32Array(16), LATENT_DIMENSIONS);

  test("a prompt becomes an image", async () => {
    expect.hasAssertions();

    const textEncoder = createSession(() => Promise.resolve({ prompt_embeds: createPromptEmbeds() }));
    const denoiser = createSession(() => Promise.resolve({ velocity: createVelocity() }));
    const decoder = createSession(() => Promise.resolve({ image: createImage() }));

    const image = await generateImage({
      denoiserFeeds: {},
      height: IMAGE_SIZE,
      prompt: PROMPT,
      seed: 0,
      sessions: { decoder, denoiser, textEncoder },
      steps: STEPS,
      tokenize,
      width: IMAGE_SIZE,
    });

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
      const textEncoder = createSession(() => Promise.resolve({ prompt_embeds: createPromptEmbeds() }));
      const denoiser = createSession(() => {
        calls += 1;
        if (calls === cancelAt) controller.abort();
        return Promise.resolve({ velocity: createVelocity() });
      });
      const decoder = createSession(() => Promise.resolve({ image: createImage() }));

      await expect(
        generateImage({
          denoiserFeeds: {},
          height: IMAGE_SIZE,
          prompt: PROMPT,
          seed: 0,
          sessions: { decoder, denoiser, textEncoder },
          signal: controller.signal,
          steps: STEPS,
          tokenize,
          width: IMAGE_SIZE,
        }),
      ).rejects.toThrowErrorMatchingInlineSnapshot(`[AbortError: This operation was aborted]`);
      expect(denoiser.run).toHaveBeenCalledTimes(cancelAt);
      expect(decoder.run).not.toHaveBeenCalled();
    },
  );
});
