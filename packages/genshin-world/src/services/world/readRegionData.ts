import type { RegionData } from "#src/models/world/RegionData";

import { readRegionDataOnce } from "#src/services/world/readRegionDataOnce";
import { getResultAsync } from "@esposter/shared";

// Each region's read, held by its base and id, so a region asked for twice is fetched once. A read that fails is
// Dropped, so the next ask fetches it again
const regionDataReads = new Map<string, Promise<RegionData>>();
// A region's data as the host serves it, rejected when its fetch fails, does not answer in time or fails its schema
export const readRegionData = (regionDataBaseUrl: string, id: string): Promise<RegionData> => {
  const key = `${regionDataBaseUrl}/${id}`;
  const held = regionDataReads.get(key);
  if (held) return held;
  const read = readRegionDataOnce(regionDataBaseUrl, id);
  regionDataReads.set(key, read);
  return getResultAsync(() => read).match(
    (regionData) => regionData,
    (error) => {
      regionDataReads.delete(key);
      throw error;
    },
  );
};
