import type { AppliedLora } from "image-diffusion";

import { combineLoraSlots } from "#src/services/imageStudio/worker/combineLoraSlots";
import { fillLoraSlots, LORA_SLOT_RANK } from "image-diffusion";
import { afterEach, describe, expect, test, vi } from "vitest";

// A helper that combines what it is sent as soon as it is sent it, or never answers, as one still working
const stubHelpers = (isAnswering: boolean) => {
  const posted = vi.fn<(loras: AppliedLora[]) => void>();
  const terminate = vi.fn<() => void>();
  vi.stubGlobal(
    "Worker",
    class extends EventTarget {
      postMessage(loras: AppliedLora[]) {
        posted(loras);
        if (isAnswering) this.dispatchEvent(new MessageEvent("message", { data: fillLoraSlots(loras) }));
      }

      terminate() {
        terminate();
      }
    },
  );
  vi.stubGlobal("self", { navigator: { hardwareConcurrency: 4 } });
  return { posted, terminate };
};

// One value in and one out, at a rank a slot can hold and at one it cannot
const createLora = (rank: number): AppliedLora => ({
  layers: ["a", "b"].map((slotName) => ({
    alpha: rank,
    down: new Float32Array(rank).fill(1),
    inputDimension: 1,
    outputDimension: 1,
    rank,
    slotName,
    up: new Float32Array(rank).fill(1),
  })),
  strength: 1,
});

describe(combineLoraSlots, () => {
  const { signal } = new AbortController();

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("files within their slots' ranks start no helper", async () => {
    expect.hasAssertions();

    const { posted } = stubHelpers(true);
    const loras = [createLora(1)];

    await expect(combineLoraSlots(loras, signal)).resolves.toStrictEqual(fillLoraSlots(loras));
    expect(posted).not.toHaveBeenCalled();
  });

  test("files over a slot's rank are combined between the helpers, which are ended after", async () => {
    expect.hasAssertions();

    const { posted, terminate } = stubHelpers(true);
    const loras = [createLora(LORA_SLOT_RANK + 1)];

    await expect(combineLoraSlots(loras, signal)).resolves.toStrictEqual(fillLoraSlots(loras));
    expect(posted).toHaveBeenCalledTimes(2);
    expect(terminate).toHaveBeenCalledTimes(2);
  });

  test("cancelling while LoRAs combine stops at once", async () => {
    expect.hasAssertions();

    const { terminate } = stubHelpers(false);
    const controller = new AbortController();
    const combining = combineLoraSlots([createLora(LORA_SLOT_RANK + 1)], controller.signal);
    controller.abort();

    await expect(combining).rejects.toThrowErrorMatchingInlineSnapshot(`[AbortError: This operation was aborted]`);
    expect(terminate).toHaveBeenCalledTimes(2);
  });
});
