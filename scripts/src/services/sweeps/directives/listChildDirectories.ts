import { NODE_MODULES_FOLDER } from "#src/services/shared/constants";
import { readdirSync } from "node:fs";
import { join } from "node:path";

const GIT_FOLDER = ".git";

// The folders directly beneath one folder of the repository, as paths relative to the root; a dependency folder is not
// Searched inside, and neither is the git folder
export const listChildDirectories = (root: string, relativeFolder: string): string[] =>
  readdirSync(join(root, relativeFolder), { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== NODE_MODULES_FOLDER && entry.name !== GIT_FOLDER)
    .map((entry) => join(relativeFolder, entry.name));
