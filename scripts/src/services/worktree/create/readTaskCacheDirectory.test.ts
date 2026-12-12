import { TASK_CACHE_DATABASE_NAME, TASK_CACHE_ROOT } from "#src/services/worktree/create/constants";
import { readTaskCacheDirectory } from "#src/services/worktree/create/readTaskCacheDirectory";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

describe(readTaskCacheDirectory, () => {
  // A version folder of the checkout's task cache, holding a database when asked to
  const createVersionFolder = (checkout: string, version: string, hasDatabase: boolean): void => {
    const directory = join(checkout, TASK_CACHE_ROOT, version);
    mkdirSync(directory, { recursive: true });
    if (hasDatabase) writeFileSync(join(directory, TASK_CACHE_DATABASE_NAME), "");
  };

  let checkout: string;

  beforeEach(() => {
    checkout = mkdtempSync(join(tmpdir(), "read-task-cache-directory-"));
  });

  afterEach(() => {
    rmSync(checkout, { force: true, recursive: true });
  });

  test("takes the newest version folder that holds a database, which is the format the installed vp writes", () => {
    expect.hasAssertions();

    createVersionFolder(checkout, "v23", true);
    createVersionFolder(checkout, "v24", true);
    createVersionFolder(checkout, "v25", false);

    expect(readTaskCacheDirectory(checkout)).toBe(join(checkout, TASK_CACHE_ROOT, "v24"));
  });

  test("throws when no version folder holds a database", () => {
    expect.hasAssertions();

    createVersionFolder(checkout, "v24", false);

    expect(() => readTaskCacheDirectory(checkout)).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: ${new InvalidOperationError(Operation.Read, checkout, "its task cache holds no version folder with a database").message}]`,
    );
  });
});
