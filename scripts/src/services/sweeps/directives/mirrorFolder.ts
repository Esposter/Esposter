import { createJunction } from "#src/services/sweeps/directives/createJunction";
import { mirrorLink } from "#src/services/sweeps/directives/mirrorLink";
import { copyFileSync, mkdirSync, readdirSync, realpathSync } from "node:fs";
import { join } from "node:path";

// A dependency folder rebuilt as a real folder whose entries reach the same places: a folder is a junction to its
// Absolute path, a file a copy, and a scope folder (`@x`) is mirrored one level down, where its own entries are linked
export const mirrorFolder = (sourceFolder: string, targetFolder: string, isScopeFolder = false): void => {
  mkdirSync(targetFolder, { recursive: true });
  for (const entry of readdirSync(sourceFolder, { withFileTypes: true })) {
    const sourcePath = join(sourceFolder, entry.name);
    const targetPath = join(targetFolder, entry.name);
    if (entry.isSymbolicLink()) mirrorLink(sourcePath, targetPath);
    else if (entry.isDirectory() && entry.name.startsWith("@") && !isScopeFolder)
      mirrorFolder(sourcePath, targetPath, true);
    else if (entry.isDirectory()) createJunction(realpathSync(sourcePath), targetPath);
    else copyFileSync(sourcePath, targetPath);
  }
};
