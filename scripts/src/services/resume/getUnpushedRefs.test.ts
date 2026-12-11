import { getUnpushedRefs } from "#src/services/resume/getUnpushedRefs";
import { describe, expect, test } from "vitest";

describe(getUnpushedRefs, () => {
  test("names each local branch but the queue's, and each worktree whose HEAD no branch names", () => {
    expect.hasAssertions();

    const branchLines = "aaaaaaaaaaaaaaa main\nbbbbbbbbbbbbbbb ai/queue\nccccccccccccccc feature\n";
    const porcelain =
      "worktree /main\nHEAD bbbbbbbbbbbbbbb\nbranch refs/heads/ai/queue\n\nworktree /main/.agents/worktrees/detached\nHEAD ddddddddddddddd\ndetached\n\nworktree /main/.agents/worktrees/branched\nHEAD ccccccccccccccc\nbranch refs/heads/feature\n";

    expect(getUnpushedRefs(branchLines, porcelain)).toStrictEqual([
      { name: "main", sha: "aaaaaaaaaaaaaaa" },
      { name: "feature", sha: "ccccccccccccccc" },
      { name: "/main/.agents/worktrees/detached", sha: "ddddddddddddddd" },
    ]);
  });
});
