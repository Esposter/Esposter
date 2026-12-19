import {
  ANIMESTUDIO_CAB_MAP_PATH,
  CAB_MAP_PATH,
  INSTALLED_BLOCKS_DIRECTORY,
} from "#src/services/genshinAssets/shared/constants";
import { copyFileProvenance } from "#src/services/provenance/copyFileProvenance";
import { readCabMap } from "#src/services/recreation/animeStudio/readCabMap";
import { writeCabMap } from "#src/services/recreation/animeStudio/writeCabMap";
import { writePartialThenMove } from "@esposter/shared-node/cache";
import { readFile, writeFile } from "node:fs/promises";
import { sep } from "node:path";

// AnimeStudio reads the CAB map beside its executable. Bind that copy to this machine's staged block links
export const placeCabMap = async (
  cabMapPath = CAB_MAP_PATH,
  toolMapPath = ANIMESTUDIO_CAB_MAP_PATH,
  blocksDirectory = INSTALLED_BLOCKS_DIRECTORY,
): Promise<void> => {
  const { records } = readCabMap(await readFile(cabMapPath));
  const localMap = writeCabMap({
    baseFolder: blocksDirectory,
    records: records.map((record) => ({ ...record, block: record.block.replaceAll("/", sep) })),
  });
  await writePartialThenMove(toolMapPath, (partialPath) => writeFile(partialPath, localMap));
  await copyFileProvenance(cabMapPath, toolMapPath);
};
