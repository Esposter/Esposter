import type { HostedAssetProduct } from "#src/models/hostedAssets/HostedAssetProduct";
import type { HostedAssetLock } from "hosted-assets";

import { getHostedAssetLockFilePath } from "#src/services/hostedAssets/getHostedAssetLockFilePath";
import { mergeHostedAssetLock } from "#src/services/hostedAssets/mergeHostedAssetLock";
import { readPublishedHostedAssetLock } from "#src/services/hostedAssets/readPublishedHostedAssetLock";
import { writeHostedAssetLock } from "#src/services/hostedAssets/writeHostedAssetLock";

// Merges a publication's planned entries onto the lock as it stands now, not as it stood when the publication began:
// The upload in between can take minutes, and a publication of another scope may have committed in that time. Resolves
// To the lock it committed
export const commitHostedAssetLock = async (
  product: HostedAssetProduct,
  scopes: string[],
  plannedLock: HostedAssetLock,
  lockFilePath: string = getHostedAssetLockFilePath(product),
): Promise<HostedAssetLock> => {
  const lock = mergeHostedAssetLock(product, await readPublishedHostedAssetLock(lockFilePath), scopes, plannedLock);
  await writeHostedAssetLock(lock, lockFilePath);
  return lock;
};
