import type { ResumeItem } from "#src/models/resume/ResumeItem";

import { UNPUSHED_ACTION } from "#src/services/resume/constants";
import { getUnpushedRefs } from "#src/services/resume/getUnpushedRefs";
import { runToolAsync } from "#src/services/resume/runToolAsync";
import { REMOTE_NAME } from "#src/services/shared/constants";
import { pluralize } from "@esposter/shared";

// Each local branch and detached worktree with commits no remote-tracking ref reaches. The command fetches origin once,
// Ahead of this read, so a push made from another checkout is reached as well
export const readUnpushedItems = async (): Promise<ResumeItem[]> => {
  const [branchLines, porcelain] = await Promise.all([
    runToolAsync("git", ["for-each-ref", "--format=%(objectname) %(refname:short)", "refs/heads"]),
    runToolAsync("git", ["worktree", "list", "--porcelain"]),
  ]);
  const counts = await Promise.all(
    getUnpushedRefs(branchLines, porcelain).map(async ({ name, sha }) => {
      const count = await runToolAsync("git", ["rev-list", "--count", sha, "--not", `--remotes=${REMOTE_NAME}`]);
      return { count: Number(count.trim()), name };
    }),
  );
  return counts
    .filter(({ count }) => count > 0)
    .map(({ count, name }) => ({
      action: UNPUSHED_ACTION,
      text: `${name} ${count} ${pluralize("commit", count)} ${REMOTE_NAME} lacks`,
    }));
};
