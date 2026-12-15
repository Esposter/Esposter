import type { HostedAssetProduct } from "#src/models/hostedAssets/HostedAssetProduct";
import type { HostedAssetLock } from "hosted-assets";

import { checkIsPinned } from "#src/services/hostedAssets/checkIsPinned";
import { HOSTED_ASSET_RETENTION_MS } from "#src/services/hostedAssets/constants";
import { getCommitsOf } from "#src/services/hostedAssets/getCommitsOf";
import { readDeployedHostedAssetLocks } from "#src/services/hostedAssets/readDeployedHostedAssetLocks";
import { readLock } from "#src/services/hostedAssets/readLock";
import { readLocksAt } from "#src/services/hostedAssets/readLocksAt";
import { readRemotes } from "#src/services/hostedAssets/readRemotes";
import { REMOTE_MAIN_REF } from "#src/services/shared/constants";

// The locks a stored object may still be reached by, in three lists. `locks` is the deployed locks: an index one of
// Them names and the bucket lacks aborts the walk. `branches` is each other remote branch's head, named so a skipped
// Index can be reported against it. `history` is HEAD and every version origin/main committed within the retention
// Window, and the one in force when the window opened. The git history is the one place a revert's lock is still
// Written, so a revert within the window still resolves
export const readLiveHostedAssetLocks = (
  product: HostedAssetProduct,
  workingTreeLock: HostedAssetLock,
): { branches: { lock: HostedAssetLock; name: string }[]; history: HostedAssetLock[]; locks: HostedAssetLock[] } => {
  const cutoff = new Date(Date.now() - HOSTED_ASSET_RETENTION_MS).toISOString();
  const historyRevisions = [
    ...getCommitsOf(product, [REMOTE_MAIN_REF, `--since=${cutoff}`]),
    ...getCommitsOf(product, ["-1", REMOTE_MAIN_REF, `--before=${cutoff}`]),
  ];
  const remotes = readRemotes();
  const branches = remotes
    .filter(({ name }) => !checkIsPinned(name) && name !== "origin/HEAD")
    .flatMap(({ name, revision }) => {
      const lock = readLock(product, revision);
      return lock === undefined ? [] : [{ lock, name }];
    });
  const history = readLocksAt(product, ["HEAD", ...new Set(historyRevisions)]);
  return { branches, history, locks: readDeployedHostedAssetLocks(product, workingTreeLock, remotes) };
};
