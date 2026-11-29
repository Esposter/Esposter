import { readdir, stat } from "node:fs/promises";
import { join } from "node:path";

// The bytes every file in a build's folder takes, which is what publishing the build costs
export const readBuildBytes = async (buildDirectory: string): Promise<number> => {
  const names = await readdir(buildDirectory);
  const sizes = await Promise.all(names.map(async (name) => (await stat(join(buildDirectory, name))).size));
  return sizes.reduce((total, size) => total + size, 0);
};
