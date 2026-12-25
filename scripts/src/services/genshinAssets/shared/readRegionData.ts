import type { RegionDataFile } from "#src/models/genshinAssets/residents/RegionDataFile";
import type { RegionId } from "genshin-world";

import { readWorldRecordToRewrite } from "#src/services/genshinAssets/shared/readWorldRecord";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { join } from "node:path";

// A region's data file as the world package holds it, with the path it is written back to under the world package's
// Data. It is read without the refusal of its stamp, since every caller rewrites it
export const readRegionData = async (region: RegionId): Promise<{ data: RegionDataFile; file: string }> => {
  const file = join("regions", `${region}.json`);
  const data = parseMachineJson<RegionDataFile>(await readWorldRecordToRewrite(file));
  return { data, file };
};
