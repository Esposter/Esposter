import { holdHostedAssetFile } from "#src/internal/services/holdHostedAssetFile";
import { TEST_MODEL_URL } from "#src/services/constants.test";
import { createMockCache } from "@esposter/db-mock/cache";
import { noop } from "@esposter/shared";
import { getEventListeners } from "node:events";
import { afterEach, describe, expect, test, vi } from "vitest";

describe(holdHostedAssetFile, () => {
  const modelText = "model";

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("a reused signal releases its listeners after failed and successful reads", async () => {
    expect.hasAssertions();

    const cache = createMockCache();
    const { signal } = new AbortController();
    const failure = new Error("offline");
    vi.spyOn(cache, "match").mockRejectedValueOnce(failure);

    await expect(holdHostedAssetFile(cache, TEST_MODEL_URL, noop, signal)).rejects.toBe(failure);
    expect(getEventListeners(signal, "abort")).toHaveLength(0);

    await cache.put(TEST_MODEL_URL, new Response(modelText));
    await Promise.all([
      holdHostedAssetFile(cache, TEST_MODEL_URL, noop, signal),
      holdHostedAssetFile(cache, TEST_MODEL_URL, noop, signal),
    ]);

    expect(getEventListeners(signal, "abort")).toHaveLength(0);
  });

  test("a store asked for an object already in flight joins that store, so one fetch serves both", async () => {
    expect.hasAssertions();

    const cache = createMockCache();
    const response = Promise.withResolvers<Response>();
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockReturnValue(response.promise);
    const onChunk = vi.fn<(byteLength: number) => void>();
    const first = holdHostedAssetFile(cache, TEST_MODEL_URL, noop);
    const joined = holdHostedAssetFile(cache, TEST_MODEL_URL, onChunk);
    response.resolve(new Response(modelText));
    const [firstBlob, joinedBlob] = await Promise.all([first, joined]);

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(joinedBlob).toBe(firstBlob);
    expect(onChunk).toHaveBeenCalledExactlyOnceWith(modelText.length);
  });

  test("a joined store is cancelled by its own signal only, so the first store's abort leaves the joined download running", async () => {
    expect.hasAssertions();

    const cache = createMockCache();
    const requested = Promise.withResolvers<void>();
    const response = Promise.withResolvers<Response>();
    vi.spyOn(globalThis, "fetch").mockImplementation((_input, init) => {
      requested.resolve();
      return Promise.race([
        response.promise,
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => {
            reject(new Error(" "));
          });
        }),
      ]);
    });
    const firstAbort = new AbortController();
    const first = holdHostedAssetFile(cache, TEST_MODEL_URL, noop, firstAbort.signal);
    const joined = holdHostedAssetFile(cache, TEST_MODEL_URL, noop);
    await requested.promise;
    firstAbort.abort();
    response.resolve(new Response(modelText));
    const [firstOutcome, joinedOutcome] = await Promise.allSettled([first, joined]);

    expect(joinedOutcome.status).toBe("fulfilled");
    expect(firstOutcome).toStrictEqual({ reason: firstAbort.signal.reason, status: "rejected" });
  });

  test("a url the cache already holds is answered from it, so the store does not fetch it again", async () => {
    expect.hasAssertions();

    const cache = createMockCache();
    await cache.put(TEST_MODEL_URL, new Response(modelText));
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error(" "));
    const onChunk = vi.fn<(byteLength: number) => void>();
    await holdHostedAssetFile(cache, TEST_MODEL_URL, onChunk);

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(onChunk).toHaveBeenCalledExactlyOnceWith(modelText.length);
  });
});
