import type { ShaderFileExport } from "#src/models/genshinAssets/shared/ShaderFileExport";

import { AnimeStudioExportType } from "#src/models/genshinAssets/shared/AnimeStudioExportType";
import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { CAB_MAP_PATH, GENSHIN_ANIMESTUDIO_OPTIONS } from "#src/services/genshinAssets/shared/constants";
import { createBlockOffsetFileFinder } from "#src/services/genshinAssets/shared/createBlockOffsetFileFinder";
import { exportBlocksBySource } from "#src/services/genshinAssets/shared/exportBlocksBySource";
import { parseCabMap } from "#src/services/recreation/animeStudio/parseCabMap";
import { readIndexedAssets } from "#src/services/recreation/animeStudio/readIndexedAssets";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { readdir, readFile } from "node:fs/promises";
import { basename, join } from "node:path";

// Every copy of each shader, exported raw and unparsed into the directory: a shader is exported nameless, so it is
// Found by its path ID in the asset index, its file by the offset the index gives it, and its block exported a folder
// Per file
export const exportShaderFiles = async (
  shaderPathIds: ReadonlySet<string>,
  directory: string,
): Promise<ShaderFileExport[]> => {
  const [cabMapBytes, shaders] = await Promise.all([
    readFile(CAB_MAP_PATH),
    readIndexedAssets(
      ({ pathId, type }) => type === AssetType.Shader && shaderPathIds.has(pathId),
      GENSHIN_ANIMESTUDIO_OPTIONS,
    ),
  ]);
  const findFile = createBlockOffsetFileFinder(parseCabMap(cabMapBytes));
  await exportBlocksBySource(
    shaders.map(({ block }) => block),
    [AssetType.Shader],
    AnimeStudioExportType.Raw,
    directory,
    { isUnparsed: true },
  );
  return Promise.all(
    shaders.map(async ({ block, offset, pathId }) => {
      const file = findFile(block, offset);
      if (!file)
        throw new InvalidOperationError(
          Operation.Read,
          pathId,
          `lies at an offset the CAB map does not know in ${block}`,
        );
      const fileDirectory = join(directory, basename(block, ".blk"), AssetType.Shader, file);
      const names = await readdir(fileDirectory);
      return { pathId, paths: names.map((name) => join(fileDirectory, name)) };
    }),
  );
};
