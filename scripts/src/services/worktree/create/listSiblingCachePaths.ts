import { TASK_CACHE_ROOT } from "#src/services/worktree/create/constants";
import { AGENT_WORKTREES_DIRECTORY } from "@esposter/configuration/constants";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

// The sibling worktrees under the main checkout's worktrees folder that have a task cache folder.
// That is every sibling a run has recorded into.
// A folder holding no database is dropped where its version folder is read.
export const listSiblingCachePaths = (mainCheckoutRoot: string, worktreePath: string): string[] => {
  const worktreesDirectory = join(mainCheckoutRoot, AGENT_WORKTREES_DIRECTORY);
  if (!existsSync(worktreesDirectory)) return [];
  return readdirSync(worktreesDirectory)
    .map((name) => join(worktreesDirectory, name))
    .filter((path) => path !== worktreePath && existsSync(join(path, TASK_CACHE_ROOT)));
};
