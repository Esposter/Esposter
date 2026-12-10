import { gameDataLock } from "#src/services/data/gameDataLock";
import { readGameDataPreloadSet } from "#src/services/data/readGameDataPreloadSet";
import { createMockCache } from "@esposter/db-mock/cache";
import { getHostedAssetUrl } from "hosted-assets";
import { afterEach, describe, expect, test, vi } from "vitest";

describe(readGameDataPreloadSet, () => {
  const lockObjects = [...Object.values(gameDataLock.objects), ...Object.values(gameDataLock.indexes)];

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("every object the lock names is preloaded under its hosted url", async () => {
    expect.hasAssertions();

    const gameDataBaseUrl = "https://hosted.test";
    vi.stubGlobal("window", { location: { href: gameDataBaseUrl } });
    vi.stubGlobal("caches", { open: () => Promise.resolve(createMockCache()) });
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(() => Promise.resolve(Response.json({ avatars: [] }))),
    );

    const { files } = await readGameDataPreloadSet(gameDataBaseUrl);
    const lockUrls = lockObjects.map((object) => getHostedAssetUrl(gameDataBaseUrl, object));

    expect(new Set(files.map(({ url }) => url))).toStrictEqual(new Set(lockUrls));
  });

  // The cache keys every entry by its absolute url, so a relative base the page serves from is made absolute first,
  // Or each preloaded file would be planned under a url the cache never holds
  test("a relative base is preloaded under the absolute urls the cache keys by", async () => {
    expect.hasAssertions();

    const gameDataBaseUrl = "/game-data";
    const pageUrl = "https://hosted.test/";
    vi.stubGlobal("window", { location: { href: pageUrl } });
    vi.stubGlobal("caches", { open: () => Promise.resolve(createMockCache()) });
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(() => Promise.resolve(Response.json({ avatars: [] }))),
    );

    const { files } = await readGameDataPreloadSet(gameDataBaseUrl);
    const absoluteGameDataBaseUrl = "https://hosted.test/game-data";
    const lockUrls = lockObjects.map((object) => getHostedAssetUrl(absoluteGameDataBaseUrl, object));

    expect(new Set(files.map(({ url }) => url))).toStrictEqual(new Set(lockUrls));
  });
});
