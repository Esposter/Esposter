import type { HostedAssetProduct } from "#src/models/hostedAssets/HostedAssetProduct";

import { readLock } from "#src/services/hostedAssets/readLock";

export const readLocksAt = (product: HostedAssetProduct, revisions: string[]) =>
  revisions.flatMap((revision) => {
    const lock = readLock(product, revision);
    return lock === undefined ? [] : [lock];
  });
