import { readGzippedText } from "#src/services/imageStudio/worker/readGzippedText";
import { createMockCache } from "@esposter/db-mock/cache";
import { afterEach, describe, expect, test, vi } from "vitest";

describe(readGzippedText, () => {
  const TOKENIZER_URL = "https://a/tokenizer.json.gz";
  const TOKENIZER_JSON = '{"version":"1.0"}';

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("reads a gzipped file the cache holds as its text", async () => {
    expect.hasAssertions();

    const cache = createMockCache();
    await cache.put(
      TOKENIZER_URL,
      new Response(new Blob([TOKENIZER_JSON]).stream().pipeThrough(new CompressionStream("gzip"))),
    );
    vi.stubGlobal("caches", { open: () => Promise.resolve(cache) });

    await expect(readGzippedText(TOKENIZER_URL)).resolves.toBe(TOKENIZER_JSON);
  });
});
