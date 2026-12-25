import type { HostedAssetDownloadFile } from "#src/models/HostedAssetDownloadFile";
import type { MockInstance } from "vitest";

import { HostedAssetStorageError } from "#src/internal/models/HostedAssetStorageError";
import { preloadHostedAssets } from "#src/internal/services/preloadHostedAssets";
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
  const modelSet = { files: files.slice(0, 1), scopePrefixes: [TEST_TERMS_URL] };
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

  test("a fully cached preload lists the cache once and reports readiness", async () => {
    expect.hasAssertions();

    await cache.put(TEST_MODEL_URL, new Response(modelText));
    await cache.put(TEST_TERMS_URL, new Response(termsText));
    const keys = vi.spyOn(cache, "keys");
    const onHeld = vi.fn<() => void>();
    const error = await preloadHostedAssets(modelSet, noop, onHeld).match(noop, (failure) => failure);

    expect(error).toBeUndefined();
    expect(keys).toHaveBeenCalledTimes(1);
    await expect(cache.match(TEST_TERMS_URL)).resolves.toBeUndefined();
    expect(onHeld).toHaveBeenCalledTimes(1);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  test("aborting during the final cache listing prevents readiness and eviction", async () => {
    expect.hasAssertions();

    const controller = new AbortController();
    const keys = cache.keys.bind(cache);
    vi.spyOn(cache, "keys")
      .mockImplementationOnce(keys)
      .mockImplementationOnce(() => {
        controller.abort();
        return keys();
      });
    const onHeld = vi.fn<() => void>();
    const remove = vi.spyOn(cache, "delete");
    await cache.put(TEST_TERMS_URL, new Response(termsText));
    const run = preloadHostedAssets(modelSet, noop, onHeld, controller.signal);
    const error = await run.match(noop, (failure) => failure);

    expect(error).toBeDefined();

    expect(onHeld).not.toHaveBeenCalled();
    expect(remove).not.toHaveBeenCalled();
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
    expect(retryOnHeld).toHaveBeenCalledTimes(1);
  });
});
