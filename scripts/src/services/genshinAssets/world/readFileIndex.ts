import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { FILE_INDEX_BLOCK, FILE_INDEX_NAME } from "#src/services/genshinAssets/world/constants";
import { exportNamedRaw } from "#src/services/genshinAssets/world/exportNamedRaw";
import { withFinalizerAsync } from "@esposter/shared";
import { createTempDirectory } from "@esposter/shared-node/cache";
import { readFile, rm } from "node:fs/promises";
import { join } from "node:path";

// The installed game's index of its files, which `parseFileIndex` finds the file each path hash names in. It is some
// Fifty megabytes, so it is exported into a folder of its own and removed once read, and a caller reads it once
export const readFileIndex = async (): Promise<Buffer> => {
  const directory = await createTempDirectory("file-index-");
  return withFinalizerAsync(
    async () => {
      exportNamedRaw(FILE_INDEX_BLOCK, AssetType.MiHoYoBinData, [FILE_INDEX_NAME], directory);
      return readFile(join(directory, AssetType.MiHoYoBinData, `${FILE_INDEX_NAME}.dat`));
    },
    () => rm(directory, { force: true, recursive: true }),
  );
};
