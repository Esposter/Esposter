import type { UnpushedRef } from "#src/models/resume/UnpushedRef";

import { parseWorktrees } from "#src/services/resume/parseWorktrees";
import { QUEUE_BRANCH } from "#src/services/shared/constants";
import { getNonEmptyLines } from "#src/services/shared/getNonEmptyLines";

// The local branches but the queue's, which its own row reports, and each detached worktree: a worktree on a branch is
// Covered by that branch's row, while a detached one holds commits no ref names
export const getUnpushedRefs = (branchLines: string, porcelain: string): UnpushedRef[] => [
  ...getNonEmptyLines(branchLines).flatMap((line) => {
    const [sha = "", name = ""] = line.split(" ");
    return name === QUEUE_BRANCH ? [] : [{ name, sha }];
  }),
  ...parseWorktrees(porcelain)
    .filter(({ detached }) => detached)
    .map(({ head, path }) => ({ name: path, sha: head })),
];
