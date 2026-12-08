import type { HostedAssetProduct } from "#src/models/hostedAssets/HostedAssetProduct";
import type { HostedAssetLock } from "hosted-assets";

import { checkHasLockAt } from "#src/services/hostedAssets/checkHasLockAt";
import { HOSTED_ASSET_RETENTION_MS } from "#src/services/hostedAssets/constants";
import { getCommitsOf } from "#src/services/hostedAssets/getCommitsOf";
import { readHistoryLockAt } from "#src/services/hostedAssets/readHistoryLockAt";
import { getNonEmptyLines } from "#src/services/shared/getNonEmptyLines";
import { runGit } from "#src/services/shared/runGit";

// Every lock a stored object may still be reached by, in two lists: `locks` is the working tree's, HEAD's and each
// Remote branch's head, and `historyLocks` is every version origin/main committed within the retention window and the
// One in force when the window opened. The git history is the one place a revert's lock is still written, so a revert
// Within the window still resolves
export const readLiveHostedAssetLocks = (
  product: HostedAssetProduct,
  workingTreeLock: HostedAssetLock,
): { historyLocks: HostedAssetLock[]; locks: HostedAssetLock[] } => {
  const cutoff = new Date(Date.now() - HOSTED_ASSET_RETENTION_MS).toISOString();
  const liveRevisions = [
    ...(checkHasLockAt(product, "HEAD") ? ["HEAD"] : []),
    ...getNonEmptyLines(runGit(["for-each-ref", "--format=%(objectname)", "refs/remotes/origin"])),
  ];
  const historyRevisions = [
    ...getCommitsOf(product, ["origin/main", `--since=${cutoff}`]),
    ...getCommitsOf(product, ["-1", "origin/main", `--before=${cutoff}`]),
  ];
  const readLocks = (revisions: string[]) =>
    [...new Set(revisions)]
      .filter((revision) => checkHasLockAt(product, revision))
      .map((revision) => readHistoryLockAt(product, revision));
  return { historyLocks: readLocks(historyRevisions), locks: [workingTreeLock, ...readLocks(liveRevisions)] };
};
