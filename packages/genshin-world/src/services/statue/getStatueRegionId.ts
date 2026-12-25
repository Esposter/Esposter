import type { RegionId } from "#src/models/shared/RegionId";

import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { parsePointLandmarkId } from "#src/services/world/parsePointLandmarkId";

// The region whose Statue of The Seven a landmark is, if it is one
export const getStatueRegionId = (landmarkId: string): RegionId | undefined => {
  const name = parsePointLandmarkId(landmarkId);
  return name?.kind === LandmarkKind.StatueOfTheSeven ? name.regionId : undefined;
};
