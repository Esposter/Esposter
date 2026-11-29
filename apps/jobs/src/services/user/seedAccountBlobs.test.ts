import type { UserInAuth } from "@esposter/db-schema";

import { getBucket } from "#src/services/storage/getBucket";
import { seedBlob } from "#src/services/storage/seedBlob.test";
import { writeJsonBlob } from "@esposter/db";
import {
  getCallBackgroundPrefix,
  getSaveBlobName,
  getUserProfileImageBlobName,
  StorageBucket,
} from "@esposter/db-schema";
import { describe } from "vitest";

export const seedAccountBlobs = async (userId: UserInAuth["id"], content: string): Promise<void> => {
  await seedBlob(StorageBucket.PublicUserAssets, getUserProfileImageBlobName(userId));
  await seedBlob(StorageBucket.UserAssets, `${getCallBackgroundPrefix(userId)}0`);
  await writeJsonBlob(getBucket(StorageBucket.GenshinAssets), getSaveBlobName(userId), content);
};

describe.todo("seedAccountBlobs");
