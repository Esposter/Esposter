import { TEST_CHANGED_MODEL_URL, TEST_MODEL_URL, TEST_ORIGIN, TEST_SHA256 } from "#src/services/constants.test";
import { evictUnnamedHostedAssets } from "#src/services/evictUnnamedHostedAssets";
import { listHeldHostedAssetUrls } from "#src/services/listHeldHostedAssetUrls";
import { createMockCache } from "@esposter/db-mock/cache";
import { afterEach, describe, expect, test, vi } from "vitest";

describe(evictUnnamedHostedAssets, () => {
  const otherProductUrl = `${TEST_ORIGIN}/b/model.pmx?sha256=${TEST_SHA256}`;
  const preloadSet = {
    files: [{ bytes: 5, path: "model.pmx", url: TEST_MODEL_URL }],
    scopePrefixes: [`${TEST_ORIGIN}/a/`],
  };

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("evicts the held entries under its scope that it does not name, and keeps its own files and other products' entries", async () => {
    expect.hasAssertions();

    const cache = createMockCache();
    await cache.put(TEST_MODEL_URL, new Response("model"));
    await cache.put(TEST_CHANGED_MODEL_URL, new Response("stale"));
    await cache.put(otherProductUrl, new Response("other"));
    vi.stubGlobal("caches", { open: () => Promise.resolve(cache) });

    await evictUnnamedHostedAssets(preloadSet);

    await expect(listHeldHostedAssetUrls(cache)).resolves.toStrictEqual(new Set([otherProductUrl, TEST_MODEL_URL]));
  });
});
