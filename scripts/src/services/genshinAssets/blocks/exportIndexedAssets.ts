import type { AnimeStudioExportType } from "#src/models/genshinAssets/shared/AnimeStudioExportType";
import type { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import type { IndexedAsset } from "#src/models/recreation/animeStudio/IndexedAsset";

import { GROUP_BY_TYPE } from "#src/services/genshinAssets/blocks/constants";
import { GENSHIN_ANIMESTUDIO_OPTIONS, INSTALLED_BLOCKS_DIRECTORY } from "#src/services/genshinAssets/shared/constants";
import { runAnimeStudio } from "#src/services/recreation/animeStudio/runAnimeStudio";
import { join } from "node:path";

// Assets of the index, each exported from its block by its exact name, converted or as the export type given
export const exportIndexedAssets = (
  assets: readonly IndexedAsset[],
  types: readonly AssetType[],
  assetsDirectory: string,
  exportType?: AnimeStudioExportType,
): void => {
  for (const [block, blockAssets] of Map.groupBy(assets, (asset) => asset.block)) {
    const names = [...new Set(blockAssets.map(({ name }) => RegExp.escape(name)))];
    runAnimeStudio(
      [
        join(INSTALLED_BLOCKS_DIRECTORY, block),
        assetsDirectory,
        "--names",
        `^(${names.join("|")})$`,
        "--types",
        ...types,
        ...GROUP_BY_TYPE,
        ...(exportType ? ["--export_type", exportType] : []),
      ],
      GENSHIN_ANIMESTUDIO_OPTIONS,
    );
  }
};
