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
// The locks a stored object may still be reached by, in three lists. `locks` is the working tree's lock and the heads
// Of origin/main and origin/ai/queue: an index one of them names and the bucket lacks aborts the walk. `branches` is
// Each other remote branch's head, named so a skipped index can be reported against it. `history` is HEAD and every
// Version origin/main committed within the retention window, and the one in force when the window opened. The git
// History is the one place a revert's lock is still written, so a revert within the window still resolves
export const readLiveHostedAssetLocks = (
  product: HostedAssetProduct,
  workingTreeLock: HostedAssetLock,
): { branches: { lock: HostedAssetLock; name: string }[]; history: HostedAssetLock[]; locks: HostedAssetLock[] } => {
  const cutoff = new Date(Date.now() - HOSTED_ASSET_RETENTION_MS).toISOString();
  const remotes = getNonEmptyLines(
    runGit(["for-each-ref", "--format=%(objectname) %(refname)", "refs/remotes/origin"]),
  ).map((line) => {
    const [revision = "", refname = ""] = line.split(" ");
    return { name: refname.slice("refs/remotes/".length), revision };
  });
  const readLock = (revision: string) =>
    checkHasLockAt(product, revision) ? readHistoryLockAt(product, revision) : undefined;
  const pinnedLocks = remotes
    .filter(({ name }) => isPinned(name))
    .flatMap(({ revision }) => {
      const lock = readLock(revision);
      return lock === undefined ? [] : [lock];
    });
  const historyRevisions = [
    ...getCommitsOf(product, ["origin/main", `--since=${cutoff}`]),
    ...getCommitsOf(product, ["-1", "origin/main", `--before=${cutoff}`]),
  ];
  const branches = remotes
    .filter(({ name }) => !isPinned(name) && name !== "origin/HEAD")
    .flatMap(({ name, revision }) => {
      const lock = readLock(revision);
      return lock === undefined ? [] : [{ lock, name }];
    });
  const history = [
    ...(checkHasLockAt(product, "HEAD") ? [readHistoryLockAt(product, "HEAD")] : []),
    ...[...new Set(historyRevisions)].flatMap((revision) => {
      const lock = readLock(revision);
      return lock === undefined ? [] : [lock];
    }),
  ];
  return { branches, history, locks: [workingTreeLock, ...pinnedLocks] };
};
