import type { UndeletableR2Bucket } from "@esposter/db";
import type { Database } from "@esposter/db-schema";

import { chargeAndCopyBlob } from "@esposter/db";
import { StorageBucket } from "@esposter/db-schema";
import { getResultAsync } from "@esposter/shared";

// Copies one asset to the destination under the same hash.
// A destination that already holds the hash is the same bytes, so nothing is copied or charged.
// Returns whether the destination now holds the asset.
// A source the bucket cannot find reads as missing, like every other reference the clone cannot follow.
export const cloneAsset = async (
  db: Database,
  userId: string,
  bucket: UndeletableR2Bucket,
  blobName: string,
  destinationBlobName: string,
): Promise<boolean> => {
  if (await bucket.head(destinationBlobName)) return true;
  // One HEAD answers both questions the copy needs.
  // It says whether the source is there, and what the clone costs its new owner.
  // A failed HEAD is logged as it falls back to a missing source.
  // So a flaky read is visible rather than a missing asset.
  const sourceObject = await getResultAsync(() => bucket.head(blobName))
    .orTee(console.error)
    .unwrapOr(null);
  if (!sourceObject) return false;

  await chargeAndCopyBlob(
    db,
    userId,
    StorageBucket.ResourceAssets,
    bucket,
    blobName,
    destinationBlobName,
    sourceObject.size,
  );
  return true;
};
