import type { HostedAssetProduct } from "#src/models/hostedAssets/HostedAssetProduct";
import type { HostedAssetLock } from "hosted-assets";

import { checkHasLockAt } from "#src/services/hostedAssets/checkHasLockAt";
import { HOSTED_ASSET_RETENTION_MS } from "#src/services/hostedAssets/constants";
import { getCommitsOf } from "#src/services/hostedAssets/getCommitsOf";
import { readHistoryLockAt } from "#src/services/hostedAssets/readHistoryLockAt";
import { getNonEmptyLines } from "#src/services/shared/getNonEmptyLines";
import { runGit } from "#src/services/shared/runGit";

// Whether a remote ref is one whose head aborts the walk when its index is missing
const isPinned = (name: string) => name === "origin/main" || name === "origin/ai/queue";
// The remote refs of origin and the revision each points at
const readRemotes = (): { name: string; revision: string }[] =>
  getNonEmptyLines(runGit(["for-each-ref", "--format=%(objectname) %(refname)", "refs/remotes/origin"])).map((line) => {
    const [revision = "", refname = ""] = line.split(" ");
    return { name: refname.slice("refs/remotes/".length), revision };
  });
// The lock a revision committed, or none for a revision that holds no lock
const readLock = (product: HostedAssetProduct, revision: string) =>
  checkHasLockAt(product, revision) ? readHistoryLockAt(product, revision) : undefined;
const readLocksAt = (product: HostedAssetProduct, revisions: string[]) =>
  revisions.flatMap((revision) => {
    const lock = readLock(product, revision);
    return lock === undefined ? [] : [lock];
  });
// The working tree's lock and the locks at the heads of origin/main and origin/ai/queue, the branches that deploy: an
// Object one of them names is read by a deployed page
export const readDeployedHostedAssetLocks = (
  product: HostedAssetProduct,
  workingTreeLock: HostedAssetLock,
): HostedAssetLock[] => [
  workingTreeLock,
  ...readLocksAt(
    product,
    readRemotes()
      .filter(({ name }) => isPinned(name))
      .map(({ revision }) => revision),
  ),
];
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
    ...getCommitsOf(product, ["origin/main", `--since=${cutoff}`]),
    ...getCommitsOf(product, ["-1", "origin/main", `--before=${cutoff}`]),
  ];
  const branches = readRemotes()
    .filter(({ name }) => !isPinned(name) && name !== "origin/HEAD")
    .flatMap(({ name, revision }) => {
      const lock = readLock(product, revision);
      return lock === undefined ? [] : [{ lock, name }];
    });
  const history = [
    ...(checkHasLockAt(product, "HEAD") ? [readHistoryLockAt(product, "HEAD")] : []),
    ...readLocksAt(product, [...new Set(historyRevisions)]),
  ];
  return { branches, history, locks: readDeployedHostedAssetLocks(product, workingTreeLock) };
};
