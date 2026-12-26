import type { PointLandmarkName } from "#src/models/world/PointLandmarkName";

import { PointLandmarkKindIdWordMap } from "#src/services/world/PointLandmarkKindIdWordMap";

// The id of a landmark at a transport point, which `parsePointLandmarkId` reads back
export const toPointLandmarkId = ({ kind, pointId, regionId }: PointLandmarkName): string =>
  `${regionId}-${PointLandmarkKindIdWordMap[kind]}-${pointId}`;
