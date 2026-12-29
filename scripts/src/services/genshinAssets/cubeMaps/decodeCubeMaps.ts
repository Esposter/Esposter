import type { ResolvedObject } from "#src/models/genshinAssets/shared/ResolvedObject";

import { CUBE_MAPS_DEFINITION } from "#src/services/genshinAssets/cubeMaps/cubeMapsDefinition";
import { INSTALLED_BLOCKS_DIRECTORY } from "#src/services/genshinAssets/shared/constants";
import { runStudioScript } from "#src/services/genshinAssets/shared/runStudioScript";
import { quotePowerShell } from "#src/services/shared/quotePowerShell";
import { join } from "node:path";

// Each cube map's pixels as `<path ID>.bgra` in the folder given, its six faces one after another
export const decodeCubeMaps = async (cubes: readonly ResolvedObject[], directory: string): Promise<void> => {
  if (cubes.length === 0) return;
  await runStudioScript(
    CUBE_MAPS_DEFINITION,
    cubes.map(({ block, file, pathId }) => {
      const [blockPath, output] = [join(INSTALLED_BLOCKS_DIRECTORY, block), join(directory, `${pathId}.bgra`)];
      return `[CubeMaps]::Write(${quotePowerShell(blockPath)}, ${quotePowerShell(file)}, ${pathId}, ${quotePowerShell(output)})`;
    }),
  );
};
