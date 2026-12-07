import type { ImageStudioAppliedLora } from "#src/models/imageStudio/ImageStudioAppliedLora";

import { readLoraFeeds } from "#src/services/imageStudio/worker/readLoraFeeds";
import { stubGpuDevice } from "#src/services/imageStudio/worker/stubGpuDevice.test";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

describe(readLoraFeeds, () => {
  const lora: ImageStudioAppliedLora = { id: "a", layers: [], strength: 0.5 };
  const { signal } = new AbortController();

  beforeEach(() => {
    stubGpuDevice();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("the same files at the same strengths are not combined again", async () => {
    expect.hasAssertions();

    const feeds = await readLoraFeeds([lora], signal);

    await expect(readLoraFeeds([{ ...lora }], signal)).resolves.toBe(feeds);
  });

  test("a changed strength combines again", async () => {
    expect.hasAssertions();

    const feeds = await readLoraFeeds([lora], signal);

    await expect(readLoraFeeds([{ ...lora, strength: 1 }], signal)).resolves.not.toBe(feeds);
  });
});
