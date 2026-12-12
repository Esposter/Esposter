import {
  TASK_CACHE_DATABASE_NAME,
  TASK_CACHE_ROOT,
  TASK_CACHE_VERSION_REGEX,
} from "#src/services/worktree/create/constants";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

// The version folder of a checkout's task cache that its installed vp records into: the newest one holding a database.
// A vp that reads an older format leaves its folder behind, and the newer folder is the format this vp writes.
// Read off the checkout, so a vp upgrade moves the copy with it, where a version named in the code would not.
export const readTaskCacheDirectory = (checkoutPath: string): string => {
  const cacheRoot = join(checkoutPath, TASK_CACHE_ROOT);
  const [newest] = (existsSync(cacheRoot) ? readdirSync(cacheRoot) : [])
    .filter(
      (name) => TASK_CACHE_VERSION_REGEX.test(name) && existsSync(join(cacheRoot, name, TASK_CACHE_DATABASE_NAME)),
    )
    .toSorted((name, otherName) => Number(otherName.slice(1)) - Number(name.slice(1)));
  if (newest === undefined)
    throw new InvalidOperationError(
      Operation.Read,
      checkoutPath,
      "its task cache holds no version folder with a database",
    );
  return join(cacheRoot, newest);
};
