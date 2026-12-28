/* oxlint-disable sequential-loops/no-await-in-loop -- Each step reads the last: a copy of a shader merges its names
   into the ones the copies before it hold, and a file's shaders are read one at a time, each up to megabytes */
import type { ShaderColorNames } from "#src/models/genshinAssets/shared/ShaderColorNames";

import { ShaderPropertyType } from "#src/models/genshinAssets/materials/ShaderPropertyType";
import { parseShaderProperties } from "#src/services/genshinAssets/materials/parseShaderProperties";
import { exportShaderFiles } from "#src/services/genshinAssets/shared/exportShaderFiles";
import { InvalidOperationError, Operation, withFinalizerAsync } from "@esposter/shared";
import { createTempDirectory } from "@esposter/shared-node/cache";
import { readFile, rm } from "node:fs/promises";

// Unity's ShaderPropertyFlags.Gamma: a colour the shader reads as saved
const GAMMA_FLAG = 32;
// Each shader's colour and vector names by its path ID, read from the property table of every copy of it, exported into
// A folder removed once read. A file holds one shader or two, read together, and a name two copies declare differently
// Is held as both, which a material holding it cannot be read by
export const readShaderColorNames = async (
  shaderPathIds: ReadonlySet<string>,
): Promise<Map<string, ShaderColorNames>> => {
  const pathIdNamesMap = new Map<string, { [Key in keyof ShaderColorNames]: Set<string> }>();
  if (shaderPathIds.size === 0) return pathIdNamesMap;
  const directory = await createTempDirectory("shader-properties-");
  return withFinalizerAsync(
    async () => {
      for (const { pathId, paths } of await exportShaderFiles(shaderPathIds, directory)) {
        const names = pathIdNamesMap.get(pathId) ?? { colorNames: new Set<string>(), vectorNames: new Set<string>() };
        for (const path of paths)
          for (const { flags, name, type } of parseShaderProperties(await readFile(path)))
            if (type === ShaderPropertyType.Color && (flags & GAMMA_FLAG) === 0) names.colorNames.add(name);
            else if (type === ShaderPropertyType.Color || type === ShaderPropertyType.Vector)
              names.vectorNames.add(name);
        pathIdNamesMap.set(pathId, names);
      }
      const missingPathId = [...shaderPathIds].find((pathId) => !pathIdNamesMap.has(pathId));
      if (missingPathId !== undefined)
        throw new InvalidOperationError(
          Operation.Read,
          missingPathId,
          "is a material's shader the asset index does not hold",
        );
      return pathIdNamesMap;
    },
    () => rm(directory, { force: true, recursive: true }),
  );
};
