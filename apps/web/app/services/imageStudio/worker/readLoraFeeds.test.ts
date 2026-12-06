import type { ImageStudioAppliedLora } from "#src/models/imageStudio/ImageStudioAppliedLora";

import { readLoraFeeds } from "#src/services/imageStudio/worker/readLoraFeeds";
import { describe, expect, test } from "vitest";

describe(readLoraFeeds, () => {
  const lora: ImageStudioAppliedLora = { id: "a", layers: [], strength: 0.5 };

  test("the same files at the same strengths are not combined again", () => {
    expect.hasAssertions();

    const feeds = readLoraFeeds([lora]);

    expect(readLoraFeeds([{ ...lora }])).toBe(feeds);
  });

  test("a changed strength combines again", () => {
    expect.hasAssertions();

    const feeds = readLoraFeeds([lora]);

    expect(readLoraFeeds([{ ...lora, strength: 1 }])).not.toBe(feeds);
  });
});
