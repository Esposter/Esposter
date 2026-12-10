import { getWorktreeName } from "#src/services/genshinParity/shared/getWorktreeName";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

describe(getWorktreeName, () => {
  test("should name a worktree by its folder under .agents/worktrees, and the shared checkout main", () => {
    expect.hasAssertions();

    const REPOSITORY_ROOT = join(TEST_FILENAME);
    const WORKTREE_NAME = "a";

    expect(getWorktreeName(join(REPOSITORY_ROOT, ".agents", "worktrees", WORKTREE_NAME))).toBe(WORKTREE_NAME);
    expect(getWorktreeName(REPOSITORY_ROOT)).toBe("main");
  });
});
