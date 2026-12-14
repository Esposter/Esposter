import { deleteDecidedResourceAssetBlobs } from "#src/services/storage/deleteDecidedResourceAssetBlobs";
import { deleteStorageBlobsAndBroadcast } from "#src/services/storage/deleteStorageBlobsAndBroadcast";
import { dropBlobNamesWrittenAfter } from "#src/services/storage/dropBlobNamesWrittenAfter";
import { getBucket } from "#src/services/storage/getBucket";
import { listBlobNames } from "@esposter/db";
import { blobDeletionQueueMessageSchema, QueueJob, StorageBucket } from "@esposter/db-schema";

// A presigned read url outlives the delete request that should have invalidated it.
// So a blob whose delete was dropped stays downloadable to anyone still holding one.
// That makes the delete an effect whose loss is unacceptable, so it is sent as a message.
// It is retried here until it lands, rather than logged away at the call site.
// A throw is that retry.
export const processBlobDeletionHandler = async (body: unknown): Promise<void> => {
  const data = blobDeletionQueueMessageSchema.parse(body);
  // Log the bucket, not the payload: a deletion message can carry hundreds of blob names, so the full array would be
  // Written out verbatim on every delivery.
  console.log(`${QueueJob.ProcessBlobDeletion} processing bucket:`, data.storageBucket);
  const bucket = getBucket(data.storageBucket);
  // A resource asset decided unreferenced may be named again before a delayed deletion lands, so one a row names is
  // Kept. That check and the delete run under each resource's lease, which is what keeps a save from naming a blob
  // Between them
  if ("blobNames" in data && data.decidedAt && data.storageBucket === StorageBucket.ResourceAssets) {
    const deletedBlobNames = await deleteDecidedResourceAssetBlobs(bucket, data.blobNames, data.decidedAt);
    console.log(`${QueueJob.ProcessBlobDeletion} deleted ${deletedBlobNames.length} blobs from ${data.storageBucket}.`);
    return;
  }
  // A prefix message carries an unbounded set the publisher could not afford to enumerate on its request path,
  // So the walk happens here — where a retry costs nothing and the time budget is the worker's, not a user's.
  // Bounded by the publisher's own instant, so a retry deletes the set that existed when the deletion was
  // Decided rather than whatever the prefix holds now — a resource republished in between keeps its new blobs
  // A named deletion decided at `decidedAt` drops any blob written since, so a retry never deletes a re-uploaded one
  const blobNames =
    "blobNames" in data
      ? await dropBlobNamesWrittenAfter(bucket, data.blobNames, data.decidedAt)
      : await listBlobNames(bucket, data.prefix, { createdBefore: data.createdBefore });
  if ("blobNames" in data && data.decidedAt)
    console.log(
      `${QueueJob.ProcessBlobDeletion} kept ${data.blobNames.length - blobNames.length} blobs written after their deletion was decided.`,
    );
  // The delete and the release of the bytes it frees are one operation, waved and retried together — see
  // `deleteStorageBlobs` and openspec/specs/resource/storage-quotas/design.md
  await deleteStorageBlobsAndBroadcast(bucket, data.storageBucket, blobNames);
  console.log(`${QueueJob.ProcessBlobDeletion} deleted ${blobNames.length} blobs from ${data.storageBucket}.`);
};
