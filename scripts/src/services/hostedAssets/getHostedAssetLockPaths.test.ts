import { getHostedAssetLockPaths } from "#src/services/hostedAssets/getHostedAssetLockPaths";
import { getHostedAssetProducts } from "#src/services/hostedAssets/getHostedAssetProducts";
import { describe, expect, test } from "vitest";

describe(getHostedAssetLockPaths, () => {
  test("names the lock of every declared product, so the game data mirror's key hashes each one", () => {
    expect.hasAssertions();

    const declaredLockPaths = getHostedAssetProducts().map(({ lockRepositoryPath }) => lockRepositoryPath);

    expect(getHostedAssetLockPaths()).toStrictEqual(expect.arrayContaining(declaredLockPaths));
  });
});
