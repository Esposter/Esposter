import type { HostedAssetProduct } from "#src/models/hostedAssets/HostedAssetProduct";

import { checkHasLockAt } from "#src/services/hostedAssets/checkHasLockAt";
import { readHistoryLockAt } from "#src/services/hostedAssets/readHistoryLockAt";

// The lock a revision committed, or none for a revision that holds no lock
export const readLock = (product: HostedAssetProduct, revision: string) =>
  checkHasLockAt(product, revision) ? readHistoryLockAt(product, revision) : undefined;
