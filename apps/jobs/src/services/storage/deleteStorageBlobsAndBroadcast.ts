import type { UndeletableR2Bucket } from "@esposter/db";
import type { StorageBucket } from "@esposter/db-schema";

import { getDb } from "#src/services/shared/getDb";
import { broadcastStorageUsage } from "#src/services/storage/broadcastStorageUsage";
import { deleteStorageBlobs } from "@esposter/db";

// A blob's delete and its release are one operation, and every owner it gave bytes back to is told.
// Every caller of `deleteStorageBlobs` in this Worker passes the broadcast, so no release tells nobody
export const deleteStorageBlobsAndBroadcast = (
  bucket: UndeletableR2Bucket,
  storageBucket: StorageBucket,
  blobNames: string[],
): Promise<void> => deleteStorageBlobs(getDb(), bucket, storageBucket, blobNames, broadcastStorageUsage);
