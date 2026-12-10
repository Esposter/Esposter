import { rankCacheSources } from "#src/services/worktree/create/rankCacheSources";
import { describe, expect, test } from "vitest";

describe(rankCacheSources, () => {
  test("ranks the fewest changed build directories first, then the most recently recorded", () => {
    expect.hasAssertions();

    expect(
      rankCacheSources([
        { changedDirectories: 2, path: "/worktrees/a", recordedAt: 300 },
        { changedDirectories: 0, path: "/worktrees/b", recordedAt: 100 },
        { changedDirectories: 0, path: "/worktrees/c", recordedAt: 200 },
      ]),
    ).toStrictEqual(["/worktrees/c", "/worktrees/b", "/worktrees/a"]);
  });

  test("ranks none when there is no candidate", () => {
    expect.hasAssertions();

    expect(rankCacheSources([])).toStrictEqual([]);
  });
});
