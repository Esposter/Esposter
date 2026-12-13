import type { UndeletableR2Bucket } from "#src/models/storage/UndeletableR2Bucket";
import type { R2Bucket } from "@cloudflare/workers-types";
import type { ChargedStorageBucket, StorageBucket } from "@esposter/db-schema";

export type StorageBucketBinding<TStorageBucket extends StorageBucket> = TStorageBucket extends ChargedStorageBucket
  ? UndeletableR2Bucket
  : R2Bucket;
