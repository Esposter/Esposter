import type { R2Bucket } from "@cloudflare/workers-types";
import type { StorageBucket } from "@esposter/db-schema";

import { getDb } from "#src/services/shared/getDb";
import { broadcastStorageUsage } from "#src/services/storage/broadcastStorageUsage";
import { deleteStorageBlobs } from "@esposter/db";

// A blob's delete and its release are one operation, and every owner it gave bytes back to is told.
// Only this helper calls `deleteStorageBlobs` in this Worker, so no caller can pass a release that tells nobody
export const deleteStorageBlobsAndBroadcast = (
  bucket: R2Bucket,
  storageBucket: StorageBucket,
  blobNames: string[],
): Promise<void> => deleteStorageBlobs(getDb(), bucket, storageBucket, blobNames, broadcastStorageUsage);
