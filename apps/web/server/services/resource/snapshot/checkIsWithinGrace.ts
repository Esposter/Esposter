import type { UndeletableR2Bucket } from "@esposter/db";

import { ASSET_GRACE_MS } from "#shared/services/resource/constants";

// A candidate written inside the grace window is kept, since an upload that dedupes onto it has just touched it and the
// Save naming it may not be stored yet. A blob already gone has no window to keep
export const checkIsWithinGrace = async (bucket: UndeletableR2Bucket, blobName: string) => {
  const object = await bucket.head(blobName);
  return object !== null && Date.now() - object.uploaded.getTime() < ASSET_GRACE_MS;
};
