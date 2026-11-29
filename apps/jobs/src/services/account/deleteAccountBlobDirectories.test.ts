import { deleteAccountBlobDirectories } from "#src/services/account/deleteAccountBlobDirectories";
import { setupBlobBucketsSuite } from "#src/services/account/setupBlobBucketsSuite.test";
import { readBlobNames } from "#src/services/storage/readBlobNames.test";
import { seedBlob } from "#src/services/storage/seedBlob.test";
import {
  getCallBackgroundPrefix,
  getSaveBlobName,
  getUserProfileImageBlobName,
  StorageBucket,
} from "@esposter/db-schema";
import { v7 } from "uuid";
import { describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/storage/getBucket"), () => import("@esposter/db-mock/workers"));

describe(deleteAccountBlobDirectories, () => {
  setupBlobBucketsSuite([
    StorageBucket.ClickerAssets,
    StorageBucket.GenshinAssets,
    StorageBucket.PublicUserAssets,
    StorageBucket.UserAssets,
  ]);

  test("removes the account's blobs under its prefix and no other account's blobs", async () => {
    expect.hasAssertions();

    const userId = v7();
    const otherUserId = v7();
    await seedBlob(StorageBucket.PublicUserAssets, getUserProfileImageBlobName(userId));
    await seedBlob(StorageBucket.PublicUserAssets, getUserProfileImageBlobName(otherUserId));
    await seedBlob(StorageBucket.UserAssets, `${getCallBackgroundPrefix(userId)}0`);
    await seedBlob(StorageBucket.GenshinAssets, getSaveBlobName(userId));
    await seedBlob(StorageBucket.ClickerAssets, getSaveBlobName(userId));
    await seedBlob(StorageBucket.UserAssets, getSaveBlobName(userId));

    await deleteAccountBlobDirectories(userId);

    await expect(readBlobNames(StorageBucket.PublicUserAssets)).resolves.toStrictEqual([
      getUserProfileImageBlobName(otherUserId),
    ]);
    await expect(readBlobNames(StorageBucket.UserAssets)).resolves.toStrictEqual([]);
    await expect(readBlobNames(StorageBucket.GenshinAssets)).resolves.toStrictEqual([]);
    await expect(readBlobNames(StorageBucket.ClickerAssets)).resolves.toStrictEqual([]);
  });
});
