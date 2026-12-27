import type { AssetFile } from "#src/models/genshinAssets/world/AssetFile";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { FILE_INDEX_BLOCK, FILE_INDEX_NAME } from "#src/services/genshinAssets/world/constants";
import { exportNamedRaw } from "#src/services/genshinAssets/world/exportNamedRaw";
import { parseFileIndex } from "#src/services/genshinAssets/world/parseFileIndex";
import { withFinalizerAsync } from "@esposter/shared";
import { createTempDirectory } from "@esposter/shared-node/cache";
import { readFile, rm } from "node:fs/promises";
import { join } from "node:path";

// The file each path hash names in the installed game, by the hash. The game's index of its files is some fifty
// Megabytes, so it is exported into a folder of its own and removed once read
export const readPathFiles = async (pathHashes: ReadonlySet<string>): Promise<Map<string, AssetFile>> => {
  const directory = await createTempDirectory("file-index-");
  return withFinalizerAsync(
    async () => {
      exportNamedRaw(FILE_INDEX_BLOCK, AssetType.MiHoYoBinData, [FILE_INDEX_NAME], directory);
      const bytes = await readFile(join(directory, AssetType.MiHoYoBinData, `${FILE_INDEX_NAME}.dat`));
      return parseFileIndex(bytes, pathHashes);
    },
    () => rm(directory, { force: true, recursive: true }),
  );
};
