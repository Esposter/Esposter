import type { Resident } from "genshin-world";

import { REGION_DATA_DIRECTORY } from "#src/services/genshinAssets/residents/constants";
import { readRegionFilenames } from "#src/services/genshinAssets/shared/readRegionFilenames";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// The residents of every region's data, in the order the region files list them, as the world package holds them
export const readRegionResidents = async (): Promise<Resident[]> => {
  const regionFileNames = await readRegionFilenames(REGION_DATA_DIRECTORY);
  const regionResidents = await Promise.all(
    regionFileNames.map(
      async (fileName) =>
        parseMachineJson<{ residents?: Resident[] }>(await readFile(join(REGION_DATA_DIRECTORY, fileName), "utf8"))
          .residents ?? [],
    ),
  );
  return regionResidents.flat();
};
