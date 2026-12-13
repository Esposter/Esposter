import type { Context } from "#server/trpc/context";
import type { UndeletableR2Bucket } from "@esposter/db";

import { touchResourceAssetBlob } from "#server/services/resource/touchResourceAssetBlob";
import { emitReleasedStorageUsage } from "#server/services/storage/emitReleasedStorageUsage";
import { findMismatchedResourceAssetHash } from "@esposter/db";

// A held address is trusted only once the bytes stored under it hash to it. Bytes that do not are removed by the check,
// So the address is not held and is written like any other. A blob that verifies is touched, restarting its grace
// Window and taking the type this upload declared, so the listing follows what the owner last said the file is
export const checkIsResourceAssetHeld = async (
  db: Context["db"],
  bucket: UndeletableR2Bucket,
  blobName: string,
  hash: string,
  contentType: string,
): Promise<boolean> => {
  const actualHash = await findMismatchedResourceAssetHash(db, bucket, blobName, hash, (userIds) =>
    emitReleasedStorageUsage(db, userIds),
  );
  if (actualHash !== undefined) return false;
  return touchResourceAssetBlob(bucket, blobName, contentType);
};
