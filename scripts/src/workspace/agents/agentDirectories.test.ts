import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { AGENT_WORKTREES_DIRECTORY } from "@esposter/configuration/constants";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, test } from "vitest";

const readGitignorePatterns = (): string[] =>
  readFileSync(resolve(REPOSITORY_ROOT, ".gitignore"), "utf8")
    .split("\n")
    .map((line) => line.trim());

/**
 * The `.gitignore` has no imports, so it repeats the worktrees directory, and this test is the only thing holding that
 * copy to the owner.
 */
describe("agentDirectories", () => {
  // The agent harness writes `.git/info/exclude`, which is machine-local — no clone or CI runner has it, so the
  // Checked-in ignore is what keeps a worktree out of `git status` everywhere else.
  test("excludes the worktrees from git", () => {
    expect.hasAssertions();

    expect(readGitignorePatterns()).toContain(AGENT_WORKTREES_DIRECTORY);
  });
});
