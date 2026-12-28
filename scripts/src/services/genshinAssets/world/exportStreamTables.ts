import { AnimeStudioGroupType } from "#src/models/genshinAssets/shared/AnimeStudioGroupType";
import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { GENSHIN_ANIMESTUDIO_OPTIONS } from "#src/services/genshinAssets/shared/constants";
import { getNamedRawArgs } from "#src/services/genshinAssets/shared/getNamedRawArgs";
import { getNameHash } from "#src/services/genshinAssets/shared/getNameHash";
import { readMonoBehaviourScriptId } from "#src/services/genshinAssets/shared/readMonoBehaviourScriptId";
import { STREAM_TABLE_SUFFIXES } from "#src/services/genshinAssets/world/constants";
import { readIndexedAssets } from "#src/services/recreation/animeStudio/readIndexedAssets";
import { runAnimeStudioAsync } from "#src/services/recreation/animeStudio/runAnimeStudioAsync";
import { withFinalizerAsync } from "@esposter/shared";
import { createTempDirectory } from "@esposter/shared-node/cache";
import { copyFile, mkdir, readdir, readFile, rm } from "node:fs/promises";
import { basename, join } from "node:path";

// The two tables of the values each stream's placements set (`STREAM_TABLE_SUFFIXES`), raw beside the stream's index
// Under its name. Every table of a stream shares one name, the hash of the stream's, with a few of other scripts, so
// Each block naming one is exported by source file and a table is known by its script. A stream that sets none has none
export const exportStreamTables = async (streamNames: readonly string[], directory: string): Promise<void> => {
  const nameStreamMap = new Map(streamNames.map((streamName) => [String(getNameHash(streamName)), streamName]));
  const assets = await readIndexedAssets(
    ({ name, type }) => type === AssetType.MonoBehaviour && nameStreamMap.has(name),
    GENSHIN_ANIMESTUDIO_OPTIONS,
  );
  const typeDirectory = join(directory, AssetType.MonoBehaviour);
  const exportDirectory = await createTempDirectory("stream-tables-");
  await withFinalizerAsync(
    async () => {
      for (const [block, blockAssets] of Map.groupBy(assets, (asset) => asset.block)) {
        const blockDirectory = join(exportDirectory, basename(block, ".blk"));
        const names = [...new Set(blockAssets.map(({ name }) => name))];
        /* oxlint-disable-next-line sequential-loops/no-await-in-loop -- Bounded concurrency: one block at a time, since
           AnimeStudio reads each whole */
        await runAnimeStudioAsync(
          getNamedRawArgs(block, AssetType.MonoBehaviour, names, blockDirectory, AnimeStudioGroupType.BySource),
          GENSHIN_ANIMESTUDIO_OPTIONS,
          { belowNormal: true },
        );
      }
      await mkdir(typeDirectory, { recursive: true });
      const files = await readdir(exportDirectory, { recursive: true, withFileTypes: true });
      await Promise.all(
        files.map(async ({ name, parentPath }) => {
          const streamName = nameStreamMap.get(basename(name, ".dat"));
          if (!streamName) return;
          const path = join(parentPath, name);
          const suffix = STREAM_TABLE_SUFFIXES.get(readMonoBehaviourScriptId(await readFile(path)));
          if (suffix) await copyFile(path, join(typeDirectory, `${streamName}${suffix}.dat`));
        }),
      );
    },
    () => rm(exportDirectory, { force: true, recursive: true }),
  );
};
