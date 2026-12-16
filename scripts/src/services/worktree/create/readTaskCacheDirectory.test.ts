import { setupTemporaryRoot } from "#src/services/shared/setupTemporaryRoot.test";
import { TASK_CACHE_DATABASE_NAME, TASK_CACHE_ROOT } from "#src/services/worktree/create/constants";
import { readTaskCacheDirectory } from "#src/services/worktree/create/readTaskCacheDirectory";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

// A version folder of the checkout's task cache, holding a database when asked to
const createVersionFolder = (checkout: string, version: string, hasDatabase: boolean): void => {
  const directory = join(checkout, TASK_CACHE_ROOT, version);
  mkdirSync(directory, { recursive: true });
  if (hasDatabase) writeFileSync(join(directory, TASK_CACHE_DATABASE_NAME), "");
};

describe(readTaskCacheDirectory, () => {
  const getCheckout = setupTemporaryRoot("read-task-cache-directory-");

  test("takes the newest version folder that holds a database, which is the format the installed vp writes", () => {
    expect.hasAssertions();

    createVersionFolder(getCheckout(), "v23", true);
    createVersionFolder(getCheckout(), "v24", true);
    createVersionFolder(getCheckout(), "v25", false);

    expect(readTaskCacheDirectory(getCheckout())).toBe(join(getCheckout(), TASK_CACHE_ROOT, "v24"));
  });

  test("throws when no version folder holds a database", () => {
    expect.hasAssertions();

    createVersionFolder(getCheckout(), "v24", false);

    expect(() => readTaskCacheDirectory(getCheckout())).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: ${new InvalidOperationError(Operation.Read, getCheckout(), "its task cache holds no version folder with a database").message}]`,
    );
  });
});
