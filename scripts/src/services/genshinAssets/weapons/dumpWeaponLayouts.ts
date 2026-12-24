import { AnimeStudioExportType } from "#src/models/genshinAssets/shared/AnimeStudioExportType";
import {
  ANIMESTUDIO_TOOL,
  GENSHIN_ASSETS_PRODUCER_PATHS,
  LAYOUT_ASSET_TYPES,
} from "#src/services/genshinAssets/shared/constants";
import { exportBlocksBySource } from "#src/services/genshinAssets/shared/exportBlocksBySource";
import { readGameVersion } from "#src/services/genshinAssets/shared/readGameVersion";
import { checkIsVouchedBy } from "#src/services/provenance/checkIsVouchedBy";
import { readFileProvenance } from "#src/services/provenance/readFileProvenance";
import { writeStampedFiles } from "#src/services/provenance/writeStampedFiles";
import { mkdir, rm } from "node:fs/promises";

// The weapons' blocks' layouts dumped into a folder and stamped once every one is, so the publish that follows a dry
// Run reads the dump the dry run left: the dump is a file an object, hundreds of thousands of them, and its export is
// Most of the roots' time. A dump of another game version, of other blocks or cut short is made again
export const dumpWeaponLayouts = async (blocks: readonly string[], directory: string): Promise<void> => {
  const provenance = await readFileProvenance(directory);
  const dumpedBlocks = new Set(provenance?.sources.map(({ name }) => name));
  if (
    checkIsVouchedBy(provenance, await readGameVersion()) &&
    dumpedBlocks.size === blocks.length &&
    blocks.every((block) => dumpedBlocks.has(block))
  )
    return;
  await writeStampedFiles(
    [directory],
    {
      command: "weapon-roots",
      producerPaths: GENSHIN_ASSETS_PRODUCER_PATHS,
      sources: blocks.map((name) => ({ name })),
      tools: [ANIMESTUDIO_TOOL],
    },
    async () => {
      await rm(directory, { force: true, recursive: true });
      await mkdir(directory, { recursive: true });
      await exportBlocksBySource(blocks, LAYOUT_ASSET_TYPES, AnimeStudioExportType.Json, directory);
    },
  );
};
