import type { AnimeStudioExportType } from "#src/models/genshinAssets/shared/AnimeStudioExportType";
import type { AssetType } from "#src/models/genshinAssets/shared/AssetType";

import { computeMemoryBoundedShardCount } from "#src/services/genshinAssets/blocks/computeMemoryBoundedShardCount";
import { exportBlockBySource } from "#src/services/genshinAssets/shared/exportBlockBySource";
import { ANIMESTUDIO_BLOCK_RUN_MEMORY_GIGABYTES } from "#src/services/recreation/animeStudio/constants";
import { forEachConcurrently } from "#src/services/shared/forEachConcurrently";

// The objects of each type in each block, exported as `exportBlockBySource` does, as many runs at once as the machine
// Holds. A run is one thread writing a file an object, so the blocks with the most objects take minutes each alone,
// And no two runs share a folder
export const exportBlocksBySource = async (
  blocks: Iterable<string>,
  types: readonly AssetType[],
  exportType: AnimeStudioExportType,
  directory: string,
  options?: { isUnparsed?: boolean },
): Promise<void> => {
  const runs = Array.from(new Set(blocks), (block) => types.map((type) => ({ block, type }))).flat();
  if (runs.length === 0) return;
  await forEachConcurrently(
    runs,
    await computeMemoryBoundedShardCount(ANIMESTUDIO_BLOCK_RUN_MEMORY_GIGABYTES),
    ({ block, type }) => exportBlockBySource(block, type, exportType, directory, options),
  );
};
