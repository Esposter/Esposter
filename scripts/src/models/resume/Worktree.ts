// One worktree of `git worktree list --porcelain`: its path, its HEAD commit, and whether no branch is checked out in it
export interface Worktree {
  detached: boolean;
  head: string;
  path: string;
}
