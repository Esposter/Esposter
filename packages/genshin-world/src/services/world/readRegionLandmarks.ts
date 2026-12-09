import type { RegionLandmarks } from "#src/services/world/JumpLandmark";

import { readJson } from "#src/services/shared/readJson";
import { REGION_LANDMARKS_SUFFIX, regionLandmarksSchema } from "#src/services/world/JumpLandmark";

// A region's landmarks file as the host serves it beside the region's data, rejected when its fetch fails or it fails
// Its schema. The world's start reads this and no region's whole data file
export const readRegionLandmarks = async (regionDataBaseUrl: string, id: string): Promise<RegionLandmarks> => {
  const json = await readJson(`/${regionDataBaseUrl}/${id}${REGION_LANDMARKS_SUFFIX}`);
  return regionLandmarksSchema.parse(json);
};
