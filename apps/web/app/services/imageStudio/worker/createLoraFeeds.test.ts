import { createLoraFeeds } from "#src/services/imageStudio/worker/createLoraFeeds";
import { takeOne } from "@esposter/shared";
import { LORA_SLOT_RANK } from "image-diffusion";
import { describe, expect, test } from "vitest";

describe(createLoraFeeds, () => {
  const slot = { inputDimension: 1, outputDimension: 1, slotName: "a" };

  test("feeds a slot no LoRA fills with zeros at a scale of zero, since the graph requires its inputs", () => {
    expect.hasAssertions();

    const feeds = createLoraFeeds([], [slot]);

    expect(Object.keys(feeds)).toStrictEqual(["a.down", "a.up", "a.scale"]);
    expect(takeOne(feeds, "a.down").dims).toStrictEqual([LORA_SLOT_RANK, 1]);
    expect(takeOne(feeds, "a.scale").data).toStrictEqual(Float32Array.of(0));
  });
});
