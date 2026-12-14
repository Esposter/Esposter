import type { UndeletableR2Bucket } from "#src/models/storage/UndeletableR2Bucket";
import type { Database, ResourceInResource } from "@esposter/db-schema";

import { createUser } from "#src/services/message/createUser.test";
import { getRowsPerStatement } from "#src/services/shared/getRowsPerStatement";
import { deleteStorageBlobs } from "#src/services/storage/deleteStorageBlobs";
import { listBlobNames } from "#src/services/storage/listBlobNames";
import { createMockDb } from "@esposter/db-mock";
import { setupMockBucket } from "@esposter/db-mock/vitest";
import { MAX_CONCURRENT_BLOB_DELETIONS, StorageBucket, storageLedgerInStorage, usersInAuth } from "@esposter/db-schema";
import { chunk } from "@esposter/shared";
import { v7 } from "uuid";
import { beforeAll, describe, expect, test } from "vitest";

describe(deleteStorageBlobs, () => {
  let db: Database;
  const userId = v7();
  const resourceId: ResourceInResource["id"] = v7();
  const countedBytes = 1;
  const removedBlobName = `${resourceId}/0`;
  const heldBlobName = `${resourceId}/1`;
  const otherHeldBlobName = `${resourceId}/2`;
  const blobNames = [removedBlobName, heldBlobName, otherHeldBlobName];
  const readStorageBytesUsed = async () =>
    (await db.query.usersInAuth.findFirst({ columns: { storageBytesUsed: true }, where: { id: { eq: userId } } }))
      ?.storageBytesUsed;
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
    await db.update(usersInAuth).set({ storageBytesUsed: countedBytes * blobNames.length });
  });

  // A delete cut short after its first name: the wave fails with one blob gone and two still stored. Only the blob that
  // Went is given back, and the two still stored stay charged for the redelivery to settle
  test("gives back the blobs a failing wave removed and keeps the rest charged", async () => {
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

    await expect(
      deleteStorageBlobs(db, failingBucket, StorageBucket.ResourceAssets, blobNames, () => Promise.resolve()),
    ).rejects.toBe(deleteError);

    await expect(listBlobNames(bucket, resourceId)).resolves.toStrictEqual([heldBlobName, otherHeldBlobName]);

    const storageLedgerEntries = await db.query.storageLedgerInStorage.findMany({ columns: { blobName: true } });

    expect(storageLedgerEntries.map(({ blobName }) => blobName).toSorted()).toStrictEqual([
      heldBlobName,
      otherHeldBlobName,
    ]);
    await expect(readStorageBytesUsed()).resolves.toBe(countedBytes * 2);
  });

  // An owner a later wave releases again is announced with the counter as its first wave left it, so the announcement
  // Has to be sent once more after the last wave, or the meter keeps showing bytes the second wave gave back
  test("announces an owner's final counter when a later wave releases it again", async () => {
    expect.hasAssertions();

    const otherUserId = v7();
    const otherResourceId: ResourceInResource["id"] = v7();
    const otherBlobNames = Array.from(
      { length: MAX_CONCURRENT_BLOB_DELETIONS + 1 },
      (_value, index) => `${otherResourceId}/${index}`,
    );
    const bucket = getBucket();
    await db.insert(usersInAuth).values(createUser(otherUserId, new Date(0), "other"));
    await Promise.all(otherBlobNames.map((blobName) => bucket.put(blobName, "")));
    await Promise.all(
      chunk(otherBlobNames, getRowsPerStatement(storageLedgerInStorage)).map((blobNamesChunk) =>
        db
          .insert(storageLedgerInStorage)
          .values(
            blobNamesChunk.map((blobName) => ({
              blobName,
              countedBytes,
              declaredBytes: countedBytes,
              expiresAt: new Date(0),
              reconciledAt: new Date(0),
              storageBucket: StorageBucket.ResourceAssets,
              userId: otherUserId,
            })),
          ),
      ),
    );
    await db.update(usersInAuth).set({ storageBytesUsed: countedBytes * otherBlobNames.length });
    const announcedBytesUsed: (number | undefined)[] = [];

    await deleteStorageBlobs(db, bucket, StorageBucket.ResourceAssets, otherBlobNames, async (userIds) => {
      expect(userIds).toStrictEqual([otherUserId]);

      const row = await db.query.usersInAuth.findFirst({
        columns: { storageBytesUsed: true },
        where: { id: { eq: otherUserId } },
      });
      announcedBytesUsed.push(row?.storageBytesUsed);
    });

    expect(announcedBytesUsed).toStrictEqual([countedBytes, 0]);
  });
});
