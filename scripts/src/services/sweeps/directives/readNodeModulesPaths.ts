import { NODE_MODULES_FOLDER } from "#src/services/shared/constants";
import { listChildDirectories } from "#src/services/sweeps/directives/listChildDirectories";
import { AGENT_WORKTREES_DIRECTORY } from "@esposter/configuration/constants";
import { existsSync } from "node:fs";
import { join } from "node:path";

// The dependency folders of the checkout at most two folders below its root, as paths relative to the root. A worktree
// Keeps dependencies of its own, which are not this checkout's, so no path beneath the worktrees folder is read
export const readNodeModulesPaths = (root: string): string[] => {
  const topFolders = listChildDirectories(root, "");
  const nestedFolders = topFolders.flatMap((folder) => listChildDirectories(root, folder));
  return ["", ...topFolders, ...nestedFolders]
    .map((folder) => join(folder, NODE_MODULES_FOLDER))
    .filter(
      (relativePath) =>
        !relativePath.replaceAll("\\", "/").startsWith(AGENT_WORKTREES_DIRECTORY) &&
        existsSync(join(root, relativePath)),
    );
};
