import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { checkWorktreePath } from "#src/services/worktree/remove/checkWorktreePath";
import { resolve } from "node:path";
import { describe, expect, test } from "vitest";

describe(checkWorktreePath, () => {
  test("refuses a relative path, naming that it resolves against the working directory", () => {
    expect.hasAssertions();

    expect(() => {
      checkWorktreePath(TEST_FILENAME);
    }).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Delete, name: a, a relative path resolves against the working directory; give the worktree's full path]`,
    );
  });

  test("accepts a full path", () => {
    expect.hasAssertions();

    expect(() => {
      checkWorktreePath(resolve(TEST_FILENAME));
    }).not.toThrow();
  });
});
