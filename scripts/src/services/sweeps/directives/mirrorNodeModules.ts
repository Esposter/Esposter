import { mirrorFolder } from "#src/services/sweeps/directives/mirrorFolder";
import { readNodeModulesPaths } from "#src/services/sweeps/directives/readNodeModulesPaths";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";

// Each dependency folder of the checkout rebuilt under the copy, where the copy holds the folder that contains it
export const mirrorNodeModules = (source: string, destination: string): void => {
  for (const relativePath of readNodeModulesPaths(source))
    if (existsSync(dirname(join(destination, relativePath))))
      mirrorFolder(join(source, relativePath), join(destination, relativePath));
};
