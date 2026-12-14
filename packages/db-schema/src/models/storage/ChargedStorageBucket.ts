import type { StorageBucket } from "#src/models/storage/StorageBucket";

// The buckets whose objects are charged against a user's quota, so removing one also gives its bytes back
export type ChargedStorageBucket = typeof StorageBucket.MessageAssets | typeof StorageBucket.ResourceAssets;
