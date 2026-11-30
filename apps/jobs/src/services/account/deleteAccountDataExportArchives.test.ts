import type { Database } from "@esposter/db-schema";

import { deleteAccountDataExportArchives } from "#src/services/account/deleteAccountDataExportArchives";
import { setupBlobBucketsSuite } from "#src/services/account/setupBlobBucketsSuite.test";
import { readBlobNames } from "#src/services/storage/readBlobNames.test";
import { seedBlob } from "#src/services/storage/seedBlob.test";
import { getDataExportBlobName } from "#src/services/user/getDataExportBlobName";
import { createMockDb } from "@esposter/db-mock";
import { createUser } from "@esposter/db-mock/workers";
import { dataExportsInUser, DataExportStatus, StorageBucket, usersInAuth } from "@esposter/db-schema";
import { v7 } from "uuid";
import { afterEach, beforeAll, describe, expect, test, vi } from "vitest";

let mockDb: Database;

vi.mock(import("#src/services/shared/getDb"), () => ({
  getDb() {
    return mockDb;
  },
}));
vi.mock(import("#src/services/storage/getBucket"), () => import("@esposter/db-mock/workers"));

describe(deleteAccountDataExportArchives, () => {
  setupBlobBucketsSuite([StorageBucket.UserAssets]);

  beforeAll(async () => {
    mockDb = (await createMockDb()).db;
  });

  afterEach(async () => {
    await mockDb.delete(usersInAuth);
  });

  test("deletes the archive each of the person's export rows names, and no other person's archive", async () => {
    expect.hasAssertions();

    const userId = v7();
    const otherUserId = v7();
    const dataExportId = v7();
    const secondDataExportId = v7();
    const otherDataExportId = v7();
    await mockDb.insert(usersInAuth).values([createUser(userId), createUser(otherUserId)]);
    await mockDb.insert(dataExportsInUser).values([
      {
        blobName: getDataExportBlobName(dataExportId),
        dataExportStatus: DataExportStatus.Ready,
        id: dataExportId,
        userId,
      },
      {
        blobName: getDataExportBlobName(secondDataExportId),
        dataExportStatus: DataExportStatus.Ready,
        id: secondDataExportId,
        userId,
      },
      // A queued export has no archive yet, so its row names no blob
      { id: v7(), dataExportStatus: DataExportStatus.Queued, userId },
      {
        blobName: getDataExportBlobName(otherDataExportId),
        dataExportStatus: DataExportStatus.Ready,
        id: otherDataExportId,
        userId: otherUserId,
      },
    ]);
    await seedBlob(StorageBucket.UserAssets, getDataExportBlobName(dataExportId));
    await seedBlob(StorageBucket.UserAssets, getDataExportBlobName(secondDataExportId));
    await seedBlob(StorageBucket.UserAssets, getDataExportBlobName(otherDataExportId));

    await deleteAccountDataExportArchives(userId);

    await expect(readBlobNames(StorageBucket.UserAssets)).resolves.toStrictEqual([
      getDataExportBlobName(otherDataExportId),
    ]);
  });

  test("a row whose archive is already gone does not fail the sweep, and the archive it still holds is removed", async () => {
    expect.hasAssertions();

    const userId = v7();
    const goneDataExportId = v7();
    const dataExportId = v7();
    await mockDb.insert(usersInAuth).values(createUser(userId));
    await mockDb.insert(dataExportsInUser).values([
      {
        blobName: getDataExportBlobName(goneDataExportId),
        dataExportStatus: DataExportStatus.Ready,
        id: goneDataExportId,
        userId,
      },
      {
        blobName: getDataExportBlobName(dataExportId),
        dataExportStatus: DataExportStatus.Ready,
        id: dataExportId,
        userId,
      },
    ]);
    await seedBlob(StorageBucket.UserAssets, getDataExportBlobName(dataExportId));

    await deleteAccountDataExportArchives(userId);

    await expect(readBlobNames(StorageBucket.UserAssets)).resolves.toStrictEqual([]);
  });
});
