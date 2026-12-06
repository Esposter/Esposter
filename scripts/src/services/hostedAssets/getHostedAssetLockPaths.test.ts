import { getHostedAssetLockPaths } from "#src/services/hostedAssets/getHostedAssetLockPaths";
import { IMAGE_STUDIO_LOCK_REPOSITORY_PATH } from "#src/services/imageStudio/constants";
import { describe, expect, test } from "vitest";

describe(getHostedAssetLockPaths, () => {
  // The model is gigabytes the browser alone loads, and a mirror holding it is past what CI can cache
  test("the mirror leaves out a product of files", () => {
    expect.hasAssertions();

    expect(getHostedAssetLockPaths()).not.toContain(IMAGE_STUDIO_LOCK_REPOSITORY_PATH);
  });
});
