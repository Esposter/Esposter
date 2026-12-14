import type { UndeletableR2Bucket } from "#src/models/storage/UndeletableR2Bucket";
import type { Database, ResourceInResource, UserInAuth } from "@esposter/db-schema";

import { createUser } from "#src/services/message/createUser.test";
import { deleteStorageDirectory } from "#src/services/storage/deleteStorageDirectory";
import { createMockDb } from "@esposter/db-mock";
import { setupMockBucket } from "@esposter/db-mock/vitest";
import { StorageBucket, storageLedgerInStorage, usersInAuth } from "@esposter/db-schema";
import { v7 } from "uuid";
import { beforeAll, describe, expect, test } from "vitest";

describe(deleteStorageDirectory, () => {
  let db: Database;
  const userId: UserInAuth["id"] = v7();
  const resourceId: ResourceInResource["id"] = v7();
  const countedBytes = 1;
  const blobNames = ["0", "1", "2"].map((name) => `${resourceId}/${name}`);
  const { getBucket } = setupMockBucket(StorageBucket.ResourceAssets);

  beforeAll(async () => {
    db = (await createMockDb()).db;
    await db.insert(usersInAuth).values(createUser(userId, new Date(0), "name"));
    const bucket = getBucket();
    await Promise.all(blobNames.map((blobName) => bucket.put(blobName, "")));
    await db
      .insert(storageLedgerInStorage)
      .values(
        blobNames.map((blobName) => ({
          blobName,
          countedBytes,
          declaredBytes: countedBytes,
          expiresAt: new Date(0),
          reconciledAt: new Date(0),
          storageBucket: StorageBucket.ResourceAssets,
          userId,
        })),
      );
  });

  // A directory delete cut short after its first blob must tell the owner of the bytes it gave back before it rethrows:
  // Once the failure is rethrown the redelivery lists only what is left, so an owner told nothing would never be told
  test("reports the owner of the blobs a failing directory delete removed before it rethrows", async () => {
    expect.hasAssertions();

    const bucket = getBucket();
    const deleteError = new Error(" ");
    const failingBucket = new Proxy(bucket, {
      get: (target, property) => {
        if (property === "delete")
          return async (blobNamesToDelete: string[]) => {
            await target.delete(blobNamesToDelete.slice(0, 1));
            throw deleteError;
          };
        const value: unknown = Reflect.get(target, property, target);
        return typeof value === "function" ? value.bind(target) : value;
      },
    }) as unknown as UndeletableR2Bucket;
    const releasedUserIds: UserInAuth["id"][][] = [];

    await expect(
      deleteStorageDirectory(db, failingBucket, StorageBucket.ResourceAssets, resourceId, (userIds) => {
        releasedUserIds.push(userIds);
        return Promise.resolve();
      }),
    ).rejects.toBe(deleteError);

    expect(releasedUserIds).toStrictEqual([[userId]]);
  });
});
