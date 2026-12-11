import type { ResumeItem } from "#src/models/resume/ResumeItem";

import { parseWorktrees } from "#src/services/resume/parseWorktrees";
import { WORKTREE_REMOVE_COMMAND } from "#src/services/worktree/remove/constants";
import { AGENT_WORKTREES_DIRECTORY } from "@esposter/configuration/constants";

const HEAD_LENGTH = 10;
// The linked worktrees of `git worktree list --porcelain`, and every folder in the main checkout's worktrees folder
// That none of them is: a removal that stopped part way leaves one git no longer lists. Its first block is the main
// Checkout, which is not a leftover
export const getWorktreeItems = (porcelain: string, readFolderNames: (directory: string) => string[]): ResumeItem[] => {
  const [mainWorktree, ...linkedWorktrees] = parseWorktrees(porcelain);
  if (!mainWorktree) return [];

  const linkedPaths = new Set(linkedWorktrees.map(({ path }) => path));
  const worktreesDirectory = `${mainWorktree.path}/${AGENT_WORKTREES_DIRECTORY}`;
  const orphanPaths = readFolderNames(worktreesDirectory)
    .map((name) => `${worktreesDirectory}/${name}`)
    .filter((path) => !linkedPaths.has(path));
  return [
    ...linkedWorktrees.map(({ head, path }) => ({
      action: `${WORKTREE_REMOVE_COMMAND} ${path} once nothing uses it`,
      text: `${path} ${head.slice(0, HEAD_LENGTH)}`,
    })),
    ...orphanPaths.map((path) => ({
      action: `${WORKTREE_REMOVE_COMMAND} ${path} once nothing in it is wanted`,
      text: `${path} no worktree registers it`,
    })),
  ];
};
