import type { HostedAssetPreloadSet } from "#src/models/HostedAssetPreloadSet";

import { useHostedAssetsPreload } from "#src/composables/useHostedAssetsPreload";
import { HostedAssetPreloadStatus } from "#src/models/HostedAssetPreloadStatus";
import {
  TEST_CHANGED_MODEL_URL,
  TEST_CHANGED_SHA256,
  TEST_MODEL_URL,
  TEST_ORIGIN,
  TEST_TERMS_URL,
} from "#src/services/constants.test";
import { listHeldHostedAssetUrls } from "#src/services/listHeldHostedAssetUrls";
import { createMockCache } from "@esposter/db-mock/cache";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

describe(useHostedAssetsPreload, () => {
  const modelUrl = TEST_MODEL_URL;
  const modelFile = { bytes: 5, path: "model.pmx", url: modelUrl };
  const set: HostedAssetPreloadSet = { files: [modelFile], scopePrefixes: [`${TEST_ORIGIN}/a/`] };

  // Runs a preload to the end over a cache, and answers its status and the spy of onHeld
  const runPreload = async (cache: ReturnType<typeof createMockCache>) => {
    vi.stubGlobal("caches", { open: () => Promise.resolve(cache) });
    const onHeld = vi.fn<() => void>();
    const { preload, status } = useHostedAssetsPreload(() => Promise.resolve(set), onHeld);
    const run = preload();
    await vi.runAllTimersAsync();
    await run;
    return { onHeld, status };
  };

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["setTimeout"] });
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(() => Promise.resolve(new Response(null, { status: 404 }))),
    );
    // The failed file's error is logged by the composable, which this suite does not need to read
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  test("a failed download does not start the game", async () => {
    expect.hasAssertions();

    vi.stubGlobal("caches", { open: () => Promise.resolve(createMockCache()) });
    const onHeld = vi.fn<() => void>();
    const { isStorageFailed, preload, status } = useHostedAssetsPreload(() => Promise.resolve(set), onHeld);
    const run = preload();
    await vi.runAllTimersAsync();
    await run;

    expect(status.value).toBe(HostedAssetPreloadStatus.Failed);
    expect(isStorageFailed.value).toBe(false);
    expect(onHeld).not.toHaveBeenCalled();
  });

  test("a file the browser's storage refuses to keep fails the preload as a storage failure", async () => {
    expect.hasAssertions();

    const cache = createMockCache();
    vi.spyOn(cache, "put").mockRejectedValue(new DOMException("Unexpected internal error.", "UnknownError"));
    vi.stubGlobal("caches", { open: () => Promise.resolve(cache) });
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(() => Promise.resolve(new Response("model"))),
    );
    const { isStorageFailed, preload, status } = useHostedAssetsPreload(
      () => Promise.resolve(set),
      vi.fn<() => void>(),
    );
    const run = preload();
    await vi.runAllTimersAsync();
    await run;

    expect(status.value).toBe(HostedAssetPreloadStatus.Failed);
    expect(isStorageFailed.value).toBe(true);
  });

  test("downloads are shown on the loading bar as the share held, whole once every file is held", async () => {
    expect.hasAssertions();

    const cache = createMockCache();
    await cache.put(modelUrl, new Response(null));
    vi.stubGlobal("caches", { open: () => Promise.resolve(cache) });

    const { downloadProgress, preload } = useHostedAssetsPreload(() => Promise.resolve(set), vi.fn<() => void>());

    expect(downloadProgress.value).toBe(0);

    const run = preload();
    await vi.runAllTimersAsync();
    await run;

    expect(downloadProgress.value).toBe(1);
  });

  test("is downloading only while a file the cache lacks is fetched", async () => {
    expect.hasAssertions();

    vi.stubGlobal("caches", { open: () => Promise.resolve(createMockCache()) });
    const { promise: preloadSet, resolve: resolvePreloadSet } = Promise.withResolvers<HostedAssetPreloadSet>();
    const requested = Promise.withResolvers<void>();
    const response = Promise.withResolvers<Response>();
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(() => {
        requested.resolve();
        return response.promise;
      }),
    );
    const { isDownloading, preload } = useHostedAssetsPreload(() => preloadSet, vi.fn<() => void>());
    const run = preload();

    // Its status is downloading while the set is still read, with nothing pending to fetch
    expect(isDownloading.value).toBe(false);

    resolvePreloadSet(set);
    await requested.promise;

    expect(isDownloading.value).toBe(true);

    response.resolve(new Response(null));
    await run;

    expect(isDownloading.value).toBe(false);
  });

  test("a second visit downloads nothing", async () => {
    expect.hasAssertions();

    const cache = createMockCache();
    await cache.put(modelUrl, new Response(null));
    const { onHeld, status } = await runPreload(cache);

    expect(status.value).toBe(HostedAssetPreloadStatus.Ready);
    expect(onHeld).toHaveBeenCalledExactlyOnceWith();
    expect(fetch).not.toHaveBeenCalled();
  });

  test("a stale object of one product is evicted and another product's object is kept", async () => {
    expect.hasAssertions();

    const cache = createMockCache();
    const staleUrl = TEST_CHANGED_MODEL_URL;
    const otherProductUrl = `${TEST_ORIGIN}/b/${TEST_CHANGED_SHA256}.png`;
    await cache.put(modelUrl, new Response(null));
    await cache.put(staleUrl, new Response(null));
    await cache.put(otherProductUrl, new Response(null));
    vi.stubGlobal("caches", { open: () => Promise.resolve(cache) });

    const { preload } = useHostedAssetsPreload(() => Promise.resolve(set), vi.fn<() => void>());
    const run = preload();
    await vi.runAllTimersAsync();
    await run;

    await expect(listHeldHostedAssetUrls(cache)).resolves.toStrictEqual(new Set([modelUrl, otherProductUrl]));
  });

  test("an eviction that fails once every file is held leaves the set ready and calls onHeld once", async () => {
    expect.hasAssertions();

    const cache = createMockCache();
    const staleUrl = TEST_CHANGED_MODEL_URL;
    await cache.put(modelUrl, new Response(null));
    await cache.put(staleUrl, new Response(null));
    vi.spyOn(cache, "delete").mockRejectedValue(new Error(" "));
    const { onHeld, status } = await runPreload(cache);

    expect(status.value).toBe(HostedAssetPreloadStatus.Ready);
    expect(onHeld).toHaveBeenCalledExactlyOnceWith();
  });

  test("a failed preload deletes nothing", async () => {
    expect.hasAssertions();

    const cache = createMockCache();
    const staleUrl = TEST_CHANGED_MODEL_URL;
    await cache.put(staleUrl, new Response(null));
    vi.stubGlobal("caches", { open: () => Promise.resolve(cache) });

    const { preload, status } = useHostedAssetsPreload(() => Promise.resolve(set), vi.fn<() => void>());
    const run = preload();
    await vi.runAllTimersAsync();
    await run;

    expect(status.value).toBe(HostedAssetPreloadStatus.Failed);
    await expect(listHeldHostedAssetUrls(cache)).resolves.toStrictEqual(new Set([staleUrl]));
  });

  // A cancelled download is not a failed one, and holds nothing it did not finish, so the page can show it as stopped
  test("a download its signal aborts goes idle and holds nothing", async () => {
    expect.hasAssertions();

    vi.stubGlobal("caches", { open: () => Promise.resolve(createMockCache()) });
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(
        (_input, init) =>
          new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener("abort", () => {
              reject(new Error(" "));
            });
          }),
      ),
    );
    const onHeld = vi.fn<() => void>();
    const { preload, status } = useHostedAssetsPreload(() => Promise.resolve(set), onHeld);
    const controller = new AbortController();
    const run = preload(controller.signal);
    controller.abort();
    await vi.runAllTimersAsync();
    await run;

    expect(status.value).toBe(HostedAssetPreloadStatus.Idle);
    expect(onHeld).not.toHaveBeenCalled();
  });

  test("an older preload aborted after a newer one began leaves the status downloading", async () => {
    expect.hasAssertions();

    vi.stubGlobal("caches", { open: () => Promise.resolve(createMockCache()) });
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(
        (_input, init) =>
          new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener("abort", () => {
              reject(new Error(" "));
            });
          }),
      ),
    );
    const newerSet: HostedAssetPreloadSet = {
      files: [{ bytes: 5, path: "terms.txt", url: TEST_TERMS_URL }],
      scopePrefixes: [`${TEST_ORIGIN}/a/`],
    };
    const readPreloadSet = vi
      .fn<() => Promise<HostedAssetPreloadSet>>()
      .mockResolvedValueOnce(set)
      .mockResolvedValueOnce(newerSet);
    const { preload, status } = useHostedAssetsPreload(readPreloadSet, vi.fn<() => void>());
    const olderAbort = new AbortController();
    const older = preload(olderAbort.signal);
    const newerAbort = new AbortController();
    const newer = preload(newerAbort.signal);
    olderAbort.abort();
    await vi.runAllTimersAsync();
    await older;

    expect(status.value).toBe(HostedAssetPreloadStatus.Downloading);

    newerAbort.abort();
    await vi.runAllTimersAsync();
    await newer;
  });
});
