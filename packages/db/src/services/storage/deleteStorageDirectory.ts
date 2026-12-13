import type { UndeletableR2Bucket } from "#src/models/storage/UndeletableR2Bucket";
import type { R2Bucket } from "@cloudflare/workers-types";
import type { ChargedStorageBucket, Database, UserInAuth } from "@esposter/db-schema";

import { deleteDirectory } from "#src/services/storage/deleteDirectory";
import { releaseStorageLedgerEntriesByPrefix } from "#src/services/storage/releaseStorageLedgerEntriesByPrefix";

// A charged directory's delete and its release as one operation. The directory takes every object at once, so it
// Gives the whole prefix's bytes back at once, and answers the owners whose counters moved
export const deleteStorageDirectory = async (
  db: Database,
  bucket: UndeletableR2Bucket,
  storageBucket: ChargedStorageBucket,
  directory: string,
): Promise<UserInAuth["id"][]> => {
  await deleteDirectory(bucket as R2Bucket, directory);
  return releaseStorageLedgerEntriesByPrefix(db, storageBucket, `${directory}/`);
};
