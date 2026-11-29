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

  test("a generation cancelled during its last step produces no image", async () => {
    expect.hasAssertions();

    const controller = new AbortController();
    let calls = 0;
    const textEncoder = createSession(() => Promise.resolve({ prompt_embeds: createPromptEmbeds() }));
    const denoiser = createSession(() => {
      calls += 1;
      if (calls === STEPS) controller.abort();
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
    expect(decoder.run).not.toHaveBeenCalled();
  });

  test("cancelling stops the generation before its next step", async () => {
    expect.hasAssertions();

    const controller = new AbortController();
    let calls = 0;
    const textEncoder = createSession(() => Promise.resolve({ prompt_embeds: createPromptEmbeds() }));
    const denoiser = createSession(() => {
      calls += 1;
      if (calls === CANCEL_AT_CALL) controller.abort();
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
    expect(denoiser.run).toHaveBeenCalledTimes(CANCEL_AT_CALL);
    expect(decoder.run).not.toHaveBeenCalled();
  });
});
