import type { ImageStudioSessionFiles } from "#src/models/imageStudio/ImageStudioSessionFiles";

import { createImageStudioClient } from "#src/services/imageStudio/createImageStudioClient";
import { describe, expect, test, vi } from "vitest";

describe(createImageStudioClient, () => {
  const file = { path: "a", url: "a" };
  const graph = { externalData: [], graph: file };
  const files: ImageStudioSessionFiles = {
    decoder: graph,
    denoiser: graph,
    encoder: graph,
    textEncoder: graph,
    tokenizer: file,
    wasmParts: [],
  };

  test("a worker that stops answers what is waiting and what is sent after", async () => {
    expect.hasAssertions();

    const worker = new EventTarget();
    const client = createImageStudioClient({
      addEventListener: worker.addEventListener.bind(worker),
      postMessage: vi.fn<(message: unknown) => void>(),
    });
    const waiting = client.load(files);
    worker.dispatchEvent(new Event("error"));

    await expect(waiting).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Create, name: load, The image worker stopped, so reload the page and try again.]`,
    );
    await expect(client.load(files)).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Create, name: load, The image worker stopped, so reload the page and try again.]`,
    );
  });
});
