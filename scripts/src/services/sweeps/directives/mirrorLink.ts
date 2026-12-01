import { createJunction } from "#src/services/sweeps/directives/createJunction";
import { copyFileSync, existsSync, realpathSync, statSync } from "node:fs";

// A link is followed to what it names, since a relative link does not resolve through a junction placed elsewhere: a
// Folder becomes a junction to it and a file a copy. A dangling link names nothing and is left out
export const mirrorLink = (sourcePath: string, targetPath: string): void => {
  if (!existsSync(sourcePath)) return;

  const resolvedPath = realpathSync(sourcePath);
  if (statSync(resolvedPath).isDirectory()) createJunction(resolvedPath, targetPath);
  else copyFileSync(resolvedPath, targetPath);
};
