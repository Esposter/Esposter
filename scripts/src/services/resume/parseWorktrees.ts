import type { Worktree } from "#src/models/resume/Worktree";

const WORKTREE_PREFIX = "worktree ";
const HEAD_PREFIX = "HEAD ";
const DETACHED_LINE = "detached";

// The worktrees of `git worktree list --porcelain`, the main checkout first
export const parseWorktrees = (porcelain: string): Worktree[] =>
  porcelain.split("\n\n").flatMap((block) => {
    const lines = block.split("\n");
    const path = lines.find((line) => line.startsWith(WORKTREE_PREFIX))?.slice(WORKTREE_PREFIX.length);
    if (path === undefined) return [];
    const head = lines.find((line) => line.startsWith(HEAD_PREFIX))?.slice(HEAD_PREFIX.length) ?? "";
    return [{ detached: lines.includes(DETACHED_LINE), head, path }];
  });
