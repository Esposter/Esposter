import { getHostedAssetLockPaths } from "#src/services/hostedAssets/getHostedAssetLockPaths";
import { describe, expect, test } from "vitest";

describe(getHostedAssetLockPaths, () => {
  test("names the committed lock of each declared product, so the game data mirror's key hashes each one", () => {
    expect.hasAssertions();

    expect(getHostedAssetLockPaths()).toStrictEqual([
      "packages/genshin-world/src/generated/gameDataLock.json",
      "apps/web/shared/generated/hostedAssets/dungeonsLock.json",
    ]);
  });
});
