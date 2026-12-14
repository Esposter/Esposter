import type { UndeletableR2Bucket } from "#src/models/storage/UndeletableR2Bucket";
import type { ChargedStorageBucket, Database, UserInAuth } from "@esposter/db-schema";

import { deleteStorageBlobs } from "#src/services/storage/deleteStorageBlobs";
import { listBlobNames } from "#src/services/storage/listBlobNames";
import { releaseStorageLedgerEntriesByPrefix } from "#src/services/storage/releaseStorageLedgerEntriesByPrefix";

// A charged directory's delete and its release as one operation. The listed blobs go through the same waves as any
// Deletion, so a directory whose delete fails part way still gives back what it removed. Once every listed blob is
// Gone, the rows left under the prefix belong to blobs the listing did not see, and they go with the directory
export const deleteStorageDirectory = async (
  db: Database,
  bucket: UndeletableR2Bucket,
  storageBucket: ChargedStorageBucket,
  directory: string,
  onReleased: (userIds: UserInAuth["id"][]) => Promise<void>,
): Promise<void> => {
  await deleteStorageBlobs(db, bucket, storageBucket, await listBlobNames(bucket, directory), onReleased);
  const releasedUserIds = await releaseStorageLedgerEntriesByPrefix(db, storageBucket, `${directory}/`);
  if (releasedUserIds.length > 0) await onReleased(releasedUserIds);
};
