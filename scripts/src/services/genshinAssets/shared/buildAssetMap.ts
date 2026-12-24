import { computeMemoryBoundedShardCount } from "#src/services/genshinAssets/blocks/computeMemoryBoundedShardCount";
import { getShardDirectory } from "#src/services/genshinAssets/blocks/getShardDirectory";
import { getShardMapName } from "#src/services/genshinAssets/blocks/getShardMapName";
import { linkInstalledBlocks } from "#src/services/genshinAssets/blocks/linkInstalledBlocks";
import { mapShard } from "#src/services/genshinAssets/blocks/mapShard";
import { mergeCabMaps } from "#src/services/genshinAssets/blocks/mergeCabMaps";
import { partitionBlockFiles } from "#src/services/genshinAssets/blocks/partitionBlockFiles";
import { writeMergedAssetMap } from "#src/services/genshinAssets/blocks/writeMergedAssetMap";
import {
  ANIMESTUDIO_MAPS_DIRECTORY,
  ANIMESTUDIO_TOOL,
  ASSET_INDEX_PATH,
  ASSET_MAP_PATH,
  ASSET_MAP_SHARDS_DIRECTORY,
  CAB_MAP_PATH,
  GENSHIN_ASSETS_PRODUCER_PATHS,
} from "#src/services/genshinAssets/shared/constants";
import { placeCabMap } from "#src/services/genshinAssets/shared/placeCabMap";
import { writeAssetIndex } from "#src/services/genshinAssets/shared/writeAssetIndex";
import { writeStampedFiles } from "#src/services/provenance/writeStampedFiles";
import { ANIMESTUDIO_RUN_MEMORY_GIGABYTES } from "#src/services/recreation/animeStudio/constants";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

// Maps every asset in the blocks the game loads by name, type and block, which a patch or a hotfix changes and so is
// Rebuilt once each. The blocks are linked as the game loads them (`linkInstalledBlocks`), then cut into `shardCount`
// Shards of consecutive files of about equal bytes, as many as the cores and the memory allow, each mapped by its own
// AnimeStudio run at once, then merged into
// The one CAB map and asset map a single run would have written, and the index is written from it
export const buildAssetMap = async (shardCount?: number): Promise<void> => {
  const shards = partitionBlockFiles(
    await linkInstalledBlocks(),
    shardCount ?? (await computeMemoryBoundedShardCount(ANIMESTUDIO_RUN_MEMORY_GIGABYTES)),
  );
  const indices = shards.map((_shard, index) => index);
  const settled = await Promise.allSettled(shards.map((files, index) => mapShard(files, index)));
  const failures = settled.flatMap((result) =>
    result.status === "rejected"
      ? [result.reason instanceof Error ? result.reason.message : String(result.reason)]
      : [],
  );
  if (failures.length > 0) throw new InvalidOperationError(Operation.Create, "AnimeStudio shards", failures.join("\n"));
  // The CLI writes each shard's CAB map into its Maps folder, so that is where they are read and cleared from. The
  // Three outputs are written inside one stamped write, so their earlier sidecars are gone before any of them changes
  const stamp = { command: "map", producerPaths: GENSHIN_ASSETS_PRODUCER_PATHS, tools: [ANIMESTUDIO_TOOL] };
  let count = 0;
  await writeStampedFiles([CAB_MAP_PATH, ASSET_MAP_PATH, ASSET_INDEX_PATH], stamp, async () => {
    const cabMaps = await Promise.all(
      indices.map((index) => readFile(join(ANIMESTUDIO_MAPS_DIRECTORY, `${getShardMapName(index)}.bin`))),
    );
    await writeFile(CAB_MAP_PATH, mergeCabMaps(cabMaps));
    await writeMergedAssetMap(
      indices.map((index) => ({
        path: join(getShardDirectory(index), `${getShardMapName(index)}.json`),
        root: join(getShardDirectory(index), "blocks"),
      })),
      ASSET_MAP_PATH,
    );
    await rm(ASSET_MAP_SHARDS_DIRECTORY, { force: true, recursive: true });
    await Promise.all(
      indices.map((index) => rm(join(ANIMESTUDIO_MAPS_DIRECTORY, `${getShardMapName(index)}.bin`), { force: true })),
    );
    count = await writeAssetIndex();
  });
  // The copy AnimeStudio reads is made once the map's stamp exists, so the copy carries it
  await placeCabMap();
  console.log(`${count} assets indexed`);
};
