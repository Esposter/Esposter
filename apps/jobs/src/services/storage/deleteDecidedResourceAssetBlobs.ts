import type { UndeletableR2Bucket } from "@esposter/db";

import { getDb } from "#src/services/shared/getDb";
import { deleteStorageBlobsAndBroadcast } from "#src/services/storage/deleteStorageBlobsAndBroadcast";
import { dropBlobNamesReferenced } from "#src/services/storage/dropBlobNamesReferenced";
import { dropBlobNamesWrittenAfter } from "#src/services/storage/dropBlobNamesWrittenAfter";
import { withResourceObjectLock } from "@esposter/db";
import { MAX_CONCURRENT_BLOB_COPIES, StorageBucket } from "@esposter/db-schema";
import { settleAll, takeOne } from "@esposter/shared";

// Decides and deletes the resource assets a release named at `decidedAt`. Each resource's lease is held across the
// Written-after check, the referenced check and the delete, so a save reserving one of these blobs either commits
// Before the rows are read or waits until the delete has landed. A resource whose row is gone cannot be leased, since
// The lease names it: nothing can name its blobs any more, so they are deleted without one
export const deleteDecidedResourceAssetBlobs = async (
  bucket: UndeletableR2Bucket,
  blobNames: string[],
  decidedAt: Date,
): Promise<string[]> => {
  const blobNamesByResourceId = Map.groupBy(blobNames, (blobName) => takeOne(blobName.split("/")));
  const deletedBlobNamesByResource = await settleAll(
    Array.from(
      blobNamesByResourceId,
      ([resourceId, resourceBlobNames]) =>
        () =>
          deleteResourceBlobNames(bucket, resourceId, resourceBlobNames, decidedAt),
    ),
    MAX_CONCURRENT_BLOB_COPIES,
  );
  return deletedBlobNamesByResource.flat();
};

const deleteResourceBlobNames = async (
  bucket: UndeletableR2Bucket,
  resourceId: string,
  blobNames: string[],
  decidedAt: Date,
): Promise<string[]> => {
  const db = getDb();
  const resource = await db.query.resourcesInResource.findFirst({
    columns: { id: true },
    where: { id: { eq: resourceId } },
  });
  if (!resource) return deleteUnreferencedBlobNames(bucket, blobNames, decidedAt);
  return withResourceObjectLock(db, resourceId, () => deleteUnreferencedBlobNames(bucket, blobNames, decidedAt));
};

const deleteUnreferencedBlobNames = async (
  bucket: UndeletableR2Bucket,
  blobNames: string[],
  decidedAt: Date,
): Promise<string[]> => {
  const writtenBeforeBlobNames = await dropBlobNamesWrittenAfter(bucket, blobNames, decidedAt);
  const unreferencedBlobNames = await dropBlobNamesReferenced(writtenBeforeBlobNames);
  await deleteStorageBlobsAndBroadcast(bucket, StorageBucket.ResourceAssets, unreferencedBlobNames);
  return unreferencedBlobNames;
};
