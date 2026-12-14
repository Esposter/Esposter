/* oxlint-disable sequential-loops/no-await-in-loop -- Bounded concurrency: MAX_CONCURRENT_BLOB_DELETIONS at a time, a
   chunk per wave */
import type { UndeletableR2Bucket } from "#src/models/storage/UndeletableR2Bucket";
import type { R2Bucket } from "@cloudflare/workers-types";
import type { Database, StorageBucket, UserInAuth } from "@esposter/db-schema";

import { deleteBlobs } from "#src/services/storage/deleteBlobs";
import { findRemovedBlobNames } from "#src/services/storage/findRemovedBlobNames";
import { releaseStorageLedgerEntries } from "#src/services/storage/releaseStorageLedgerEntries";
import { MAX_CONCURRENT_BLOB_DELETIONS } from "@esposter/db-schema";
import { chunk, getResultAsync, rethrowRejections } from "@esposter/shared";

// Removing a blob and giving its bytes back are one operation, so they live in one function: the ledger row is
// The only record of who was charged for a blob, and a blob deleted with its row left standing is bytes held
// Against a user for a file that no longer exists — visible to them as a storage bar that never comes down.
//
// A prefix set has no ceiling, so the work goes out in bounded waves: one unchunked release past a few tens of
// Thousands of names would bind one JSON array too large for a single D1 bound string. Each wave releases exactly the
// Names the bucket no longer holds once it has run, so a wave that throws gives back the blobs it removed before
// Rethrowing, and the redelivered event re-resolves only what is left. `onReleased` is
// Handed each wave's owners as the wave lands, for the same reason the release itself does not wait: a wave that gives
// Bytes back and then throws would otherwise announce nothing, and the redelivery that follows re-resolves a smaller
// Set, one that can be empty, leaving the meter stale with nothing left to fix it. Deduped across waves, so a
// Directory-sized deletion costs its owner one re-read rather than one per wave: the first wave to release an owner
// Announces it, and an owner a later wave releases again is announced once more, after the last wave or before a
// Rethrow, since that later wave moved the meter with nothing said.
export const deleteStorageBlobs = async (
  db: Database,
  bucket: UndeletableR2Bucket,
  bucketName: StorageBucket,
  blobNames: string[],
  onReleased: (userIds: UserInAuth["id"][]) => Promise<void>,
): Promise<void> => {
  const releasedUserIds = new Set<UserInAuth["id"]>();
  const staleUserIds = new Set<UserInAuth["id"]>();
  const announceStaleUserIds = async () => {
    if (staleUserIds.size === 0) return;
    const userIds = [...staleUserIds];
    staleUserIds.clear();
    await onReleased(userIds);
  };
  for (const blobNamesChunk of chunk(blobNames, MAX_CONCURRENT_BLOB_DELETIONS)) {
    const errors: Error[] = [];
    /* oxlint-disable-next-line typescript/no-unsafe-type-assertion -- exception: the one primitive that deletes from a
       charged bucket takes back the delete its handle withholds */
    const deletedBlobNames = await getResultAsync(() => deleteBlobs(bucket as R2Bucket, blobNamesChunk)).match(
      () => blobNamesChunk,
      (error) => {
        errors.push(error);
        return findRemovedBlobNames(bucket, blobNamesChunk);
      },
    );
    // After the blobs are gone, so a release can never hand bytes back for a blob still stored
    const newlyReleasedUserIds: UserInAuth["id"][] = [];
    const releasedWaveUserIds = await releaseStorageLedgerEntries(db, bucketName, deletedBlobNames);
    for (const userId of releasedWaveUserIds)
      if (releasedUserIds.has(userId)) staleUserIds.add(userId);
      else newlyReleasedUserIds.push(userId);
    for (const userId of newlyReleasedUserIds) releasedUserIds.add(userId);
    if (newlyReleasedUserIds.length > 0) await onReleased(newlyReleasedUserIds);
    // Rethrown once the release has landed, never before it: the failure is what makes the queue redeliver, and the
    // Blobs this wave did remove must not wait for that redelivery to be given back. The stale owners are announced
    // Before the rethrow too, since a redelivery re-resolves only what is left and would never see them
    if (errors.length > 0) await announceStaleUserIds();
    rethrowRejections(errors);
  }
  await announceStaleUserIds();
};
