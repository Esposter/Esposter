// A local branch or a detached worktree, named, with the commit it points at
export interface UnpushedRef {
  name: string;
  sha: string;
}
