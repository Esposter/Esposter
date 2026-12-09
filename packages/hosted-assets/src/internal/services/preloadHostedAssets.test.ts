import type { HostedAssetDownloadFile } from "#src/models/HostedAssetDownloadFile";
import type { MockInstance } from "vitest";

import { HostedAssetStorageError } from "#src/internal/models/HostedAssetStorageError";
import { preloadHostedAssets } from "#src/internal/services/preloadHostedAssets";
import { HOSTED_ASSETS_CACHE_NAME } from "#src/services/constants";
import { TEST_MODEL_URL, TEST_TERMS_URL } from "#src/services/constants.test";
import { listHeldHostedAssetUrls } from "#src/services/listHeldHostedAssetUrls";
import { createMockCache } from "@esposter/db-mock/cache";
import { noop } from "@esposter/shared";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

describe(preloadHostedAssets, () => {
  const modelText = "model";
  const termsText = "terms";
  const files: HostedAssetDownloadFile[] = [
    { bytes: 5, path: "model.pmx", url: TEST_MODEL_URL },
    { bytes: 5, path: "terms.txt", url: TEST_TERMS_URL },
  ];
  const preloadSet = { files, scopePrefixes: [] };
  let cache: ReturnType<typeof createMockCache>;
  let fetchSpy: MockInstance<typeof fetch>;

  beforeEach(() => {
    cache = createMockCache();
    vi.stubGlobal("caches", { open: () => Promise.resolve(cache) });
    fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation((url) => Promise.resolve(new Response(url === TEST_MODEL_URL ? modelText : termsText)));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  test("a file the browser does not keep after its download is named as missing, and the retry fetches only that file", async () => {
    expect.hasAssertions();

    // The browser accepts the terms file's write and does not keep it
    const put = cache.put;
    const putSpy = vi
      .spyOn(cache, "put")
      .mockImplementation((url, response) => (url === TEST_TERMS_URL ? Promise.resolve() : put(url, response)));
    const firstOnHeld = vi.fn<() => void>();
    const firstRun = preloadHostedAssets(preloadSet, noop, firstOnHeld);
    const firstError = await firstRun.match(noop, (error) => error);
    const heldAfterFirstRun = await listHeldHostedAssetUrls(cache);
    putSpy.mockRestore();
    fetchSpy.mockClear();

    const retryOnHeld = vi.fn<() => void>();
    const retryRun = preloadHostedAssets(preloadSet, noop, retryOnHeld);
    const retryError = await retryRun.match(noop, (error) => error);

    expect(firstError).toStrictEqual(
      new HostedAssetStorageError("terms.txt", "1 of 2 files are missing from the cache after the download"),
    );
    expect(firstOnHeld).not.toHaveBeenCalled();
    expect(heldAfterFirstRun).toStrictEqual(new Set([TEST_MODEL_URL]));
    expect(fetchSpy.mock.calls.map(([url]) => url)).toStrictEqual([TEST_TERMS_URL]);
    expect(retryError).toBeUndefined();
    expect(retryOnHeld).toHaveBeenCalledOnce();
  });
});
