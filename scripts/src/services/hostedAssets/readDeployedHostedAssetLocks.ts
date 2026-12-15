import type { HostedAssetProduct } from "#src/models/hostedAssets/HostedAssetProduct";
import type { HostedAssetLock } from "hosted-assets";

import { checkIsPinned } from "#src/services/hostedAssets/checkIsPinned";
import { readLocksAt } from "#src/services/hostedAssets/readLocksAt";
import { readRemotes } from "#src/services/hostedAssets/readRemotes";

// The working tree's lock and the locks at the heads of origin/main and origin/ai/queue, the branches that deploy: an
// Object one of them names is read by a deployed page
export const readDeployedHostedAssetLocks = (
  product: HostedAssetProduct,
  workingTreeLock: HostedAssetLock,
  remotes: ReturnType<typeof readRemotes> = readRemotes(),
): HostedAssetLock[] => [
  workingTreeLock,
  ...readLocksAt(
    product,
    remotes.filter(({ name }) => checkIsPinned(name)).map(({ revision }) => revision),
  ),
];
