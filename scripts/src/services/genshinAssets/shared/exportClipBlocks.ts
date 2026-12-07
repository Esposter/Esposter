import type { AnimeStudioExportType } from "#src/models/genshinAssets/shared/AnimeStudioExportType";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { GENSHIN_ANIMESTUDIO_OPTIONS, INSTALLED_BLOCKS_DIRECTORY } from "#src/services/genshinAssets/shared/constants";
import { runAnimeStudio } from "#src/services/recreation/animeStudio/runAnimeStudio";
import { mkdir } from "node:fs/promises";
import { basename, join } from "node:path";

// Exports the clips a name pattern matches from each block holding them, in the export type given, a folder per block
// Under the directory
export const exportClipBlocks = async (
  clipPattern: string,
  blocks: readonly string[],
  directory: string,
  exportType: AnimeStudioExportType,
): Promise<void> => {
  // Made here, since AnimeStudio makes it only for a block holding a clip it exports
  await mkdir(directory, { recursive: true });
  for (const block of blocks)
    runAnimeStudio(
      [
        join(INSTALLED_BLOCKS_DIRECTORY, block),
        join(directory, basename(block, ".blk")),
        "--types",
        AssetType.AnimationClip,
        "--names",
        clipPattern,
        "--export_type",
        exportType,
      ],
      GENSHIN_ANIMESTUDIO_OPTIONS,
    );
};
