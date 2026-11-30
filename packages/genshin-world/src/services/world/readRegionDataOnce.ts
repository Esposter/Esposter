import type { RegionData } from "#src/models/world/RegionData";

import { regionDataSchema } from "#src/models/world/RegionData";
import { readJson } from "#src/services/shared/readJson";

export const readRegionDataOnce = async (regionDataBaseUrl: string, id: string): Promise<RegionData> => {
  const json = await readJson(`/${regionDataBaseUrl}/${id}.json`);
  return regionDataSchema.parse(json);
};
