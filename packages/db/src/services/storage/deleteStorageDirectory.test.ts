import type { ResourceInResource, UserInAuth } from "@esposter/db-schema";

import { createFailingBucket } from "#src/services/storage/createFailingBucket.test";
import { deleteStorageDirectory } from "#src/services/storage/deleteStorageDirectory";
import { setupStorageLedger } from "#src/services/storage/setupStorageLedger.test";
import { setupMockBucket } from "@esposter/db-mock/vitest";
import { StorageBucket } from "@esposter/db-schema";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

describe(deleteStorageDirectory, () => {
  const userId: UserInAuth["id"] = v7();
  const resourceId: ResourceInResource["id"] = v7();
  const blobNames = ["0", "1", "2"].map((name) => `${resourceId}/${name}`);
  const { getBucket } = setupMockBucket(StorageBucket.ResourceAssets);
  const getDb = setupStorageLedger(getBucket, userId, blobNames);

  // A directory delete cut short after its first blob must tell the owner of the bytes it gave back before it rethrows:
  // Once the failure is rethrown the redelivery lists only what is left, so an owner told nothing would never be told
  test("reports the owner of the blobs a failing directory delete removed before it rethrows", async () => {
    expect.hasAssertions();

    const deleteError = new Error(" ");
    const failingBucket = createFailingBucket(getBucket(), deleteError);
    const releasedUserIds: UserInAuth["id"][][] = [];

    await expect(
      deleteStorageDirectory(getDb(), failingBucket, StorageBucket.ResourceAssets, resourceId, (userIds) => {
        releasedUserIds.push(userIds);
        return Promise.resolve();
      }),
    ).rejects.toBe(deleteError);

    expect(releasedUserIds).toStrictEqual([[userId]]);
  });
});
