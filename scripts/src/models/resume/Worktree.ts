// One worktree of `git worktree list --porcelain`: its path, its HEAD commit,
// And whether no branch is checked out in it
export interface Worktree {
  detached: boolean;
  head: string;
  path: string;
}
