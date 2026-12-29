import type { ResolvedObject } from "#src/models/genshinAssets/shared/ResolvedObject";
import type { LampKey } from "genshin-engine";

import { AnimeStudioExportType } from "#src/models/genshinAssets/shared/AnimeStudioExportType";
import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { exportResolvedAssets } from "#src/services/genshinAssets/blocks/exportResolvedAssets";
import { parseLampFalloff } from "#src/services/genshinAssets/lamps/parseLampFalloff";
import { withFinalizerAsync } from "@esposter/shared";
import { createTempDirectory } from "@esposter/shared-node/cache";
import { readFile, rm } from "node:fs/promises";
import { join } from "node:path";

// The tables a region's lights fade by, by their path IDs, exported and removed once read
export const readLampFalloffs = async (falloffs: readonly ResolvedObject[]): Promise<Record<string, LampKey[]>> => {
  const directory = await createTempDirectory("lamp-falloffs-");
  return withFinalizerAsync(
    async () => {
      const { assets } = await exportResolvedAssets(
        falloffs,
        [AssetType.Texture2D],
        directory,
        AnimeStudioExportType.Raw,
      );
      const keys = await Promise.all(
        assets.map(async ({ name, pathId }) => {
          const bytes = await readFile(join(directory, AssetType.Texture2D, `${name}.dat`));
          return [pathId, parseLampFalloff(bytes)] as const;
        }),
      );
      return Object.fromEntries(keys);
    },
    () => rm(directory, { force: true, recursive: true }),
  );
};
