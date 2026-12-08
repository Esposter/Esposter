import type { R2BucketClient } from "#src/models/cloudflare/R2BucketClient";

// Whether the bucket's listing holds the key. A read that came back empty is not proof an object is absent, so a walk
// Skipping a missing index asks the listing, which names every key the bucket holds
export const checkIsListedAt = async (bucketClient: R2BucketClient, key: string): Promise<boolean> =>
  (await bucketClient.list(key)).some((object) => object.key === key);
