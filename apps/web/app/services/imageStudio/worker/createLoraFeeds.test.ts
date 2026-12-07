import { createLoraFeeds } from "#src/services/imageStudio/worker/createLoraFeeds";
import { stubGpuDevice } from "#src/services/imageStudio/worker/stubGpuDevice.test";
import { takeOne } from "@esposter/shared";
import { LORA_SLOT_RANK } from "image-diffusion";
import { afterEach, describe, expect, test, vi } from "vitest";

describe(createLoraFeeds, () => {
  const slot = { inputDimension: 1, outputDimension: 1, slotName: "a" };

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("feeds every slot from the card, one no LoRA fills with the zeros a new buffer holds", () => {
    expect.hasAssertions();

    const { device, writeBuffer } = stubGpuDevice();
    const { feeds } = createLoraFeeds(device, [], [slot]);

    expect(Object.entries(feeds).map(([name, { dims, location }]) => [name, dims, location])).toStrictEqual([
      ["a.down", [LORA_SLOT_RANK, 1], "gpu-buffer"],
      ["a.up", [1, LORA_SLOT_RANK], "gpu-buffer"],
      ["a.scale", [1], "gpu-buffer"],
    ]);
    // Only the scale of one is written
    expect(writeBuffer).toHaveBeenCalledTimes(1);
    expect(takeOne(feeds, "a.down").gpuBuffer).toBe(takeOne(feeds, "a.up").gpuBuffer);
  });

  test("releasing destroys every buffer it made", () => {
    expect.hasAssertions();

    const { createBuffer, destroy, device } = stubGpuDevice();
    createLoraFeeds(device, [], [slot]).release();

    expect(destroy).toHaveBeenCalledTimes(createBuffer.mock.calls.length);
  });
});
