import type { R2Bucket } from "@cloudflare/workers-types";
import type { StorageBucket } from "@esposter/db-schema";

import { mockBuckets } from "#server/services/storage/mockBuckets.test";
import { requestBlobsStorage } from "#server/services/storage/requestBlobs";
import { recordStorageBucket } from "@esposter/db";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { describe } from "vitest";

// Registered for every suite in the setup file, so a suite that never makes its bucket fails at the read rather than
// Reaching a binding that does not exist under Node
export const getBucket = (storageBucket: StorageBucket): R2Bucket => {
  const bucket = mockBuckets[storageBucket];

  if (!bucket) throw new InvalidOperationError(Operation.Read, getBucket.name, storageBucket);

  return recordStorageBucket(storageBucket, bucket, () => requestBlobsStorage.getStore());
};

describe.todo("getBucket");
