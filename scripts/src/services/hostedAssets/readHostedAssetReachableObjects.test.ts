import type { R2BucketClient } from "#src/models/cloudflare/R2BucketClient";
import type { HostedAssetLock } from "hosted-assets";

import { createMemoryR2BucketClient } from "#src/services/cloudflare/createMemoryR2BucketClient.test";
import { readHostedAssetReachableObjects } from "#src/services/hostedAssets/readHostedAssetReachableObjects";
import { describe, expect, test } from "vitest";

// A lock naming one index under the key, which is its scope
const createLock = (key: string, sha256: string): HostedAssetLock => ({
  indexes: { [key]: { bytes: 0, extension: ".json", scope: key, sha256 } },
  objects: {},
});

describe(readHostedAssetReachableObjects, () => {
  const HASH = "0".repeat(64);
  const OTHER_HASH = "1".repeat(64);

  // A missing index is skipped only when the listing confirms it absent. A read that comes back empty while the listing
  // Still holds the key is not proof of absence, so the walk aborts rather than skip it
  test("aborts a missing index the listing still holds, though its read came back empty", async () => {
    expect.hasAssertions();

    const bucketClient = createMemoryR2BucketClient();
    await bucketClient.put(`kits/${HASH}.json`, new TextEncoder().encode("{}"));
    const emptyReadClient: R2BucketClient = { ...bucketClient, get: () => Promise.resolve(undefined) };

    await expect(
      readHostedAssetReachableObjects(emptyReadClient, [], [], [createLock("kits", HASH)]),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: kits/0000000000000000000000000000000000000000000000000000000000000000.json, is named by a lock but missing from its bucket]`,
    );
  });

  // Only an index no live lock names may be skipped: one a live lock names aborts even when the listing confirms it
  // Absent, while one only history or another branch names is skipped and listed
  test("aborts an index a live lock names, and skips an absent index only a past revision names", async () => {
    expect.hasAssertions();

    const bucketClient = createMemoryR2BucketClient();

    await expect(
      readHostedAssetReachableObjects(bucketClient, [createLock("profile", HASH)], [], [createLock("profile", HASH)]),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: profile/0000000000000000000000000000000000000000000000000000000000000000.json, is named by a lock but missing from its bucket]`,
    );
    await expect(
      readHostedAssetReachableObjects(bucketClient, [], [], [createLock("kits", OTHER_HASH)]),
    ).resolves.toStrictEqual({
      objects: [{ extension: ".json", scope: "kits", sha256: OTHER_HASH }],
      skippedIndexPaths: [`kits/${OTHER_HASH}.json`],
    });
  });
});
