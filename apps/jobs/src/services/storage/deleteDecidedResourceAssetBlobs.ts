import type { UndeletableR2Bucket } from "@esposter/db";

import { getDb } from "#src/services/shared/getDb";
import { deleteStorageBlobsAndBroadcast } from "#src/services/storage/deleteStorageBlobsAndBroadcast";
import { dropBlobNamesReferenced } from "#src/services/storage/dropBlobNamesReferenced";
import { dropBlobNamesWrittenAfter } from "#src/services/storage/dropBlobNamesWrittenAfter";
import { withResourceObjectLock } from "@esposter/db";
import { MAX_CONCURRENT_BLOB_COPIES, MAX_CONCURRENT_BLOB_DELETIONS, StorageBucket } from "@esposter/db-schema";
import { chunk, settleAll, takeOne } from "@esposter/shared";

// Decides and deletes the resource assets a release named at `decidedAt`. Each wave of a resource's blobs is judged
// And deleted under that resource's lease, so a save reserving one of these blobs either commits before the rows are
// Read or waits until the delete of its wave has landed. A lease covers one wave, not the whole delete, so it cannot
// Lapse partway through a long delete. A resource whose row is gone cannot be leased, since the lease names it: nothing
// Can name its blobs any more, so they are deleted without one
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
  const deleteWave = (waveBlobNames: string[]) =>
    resource
      ? withResourceObjectLock(db, resourceId, () => deleteUnreferencedBlobNames(bucket, waveBlobNames, decidedAt))
      : deleteUnreferencedBlobNames(bucket, waveBlobNames, decidedAt);
  const deletedBlobNames: string[] = [];
  /* oxlint-disable sequential-loops/no-await-in-loop -- Lock order: each wave takes the resource's lease in turn, so
     one resource's waves never hold it at once */
  for (const waveBlobNames of chunk(blobNames, MAX_CONCURRENT_BLOB_DELETIONS))
    deletedBlobNames.push(...(await deleteWave(waveBlobNames)));
  // oxlint-enable sequential-loops/no-await-in-loop
  return deletedBlobNames;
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
