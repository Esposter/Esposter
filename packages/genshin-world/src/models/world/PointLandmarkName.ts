import type { RegionId } from "#src/models/shared/RegionId";
import type { PointLandmarkKind } from "#src/models/world/PointLandmarkKind";

// What the id of a landmark at a transport point says of it: the region it stands in, its kind and the scene's point
export interface PointLandmarkName {
  kind: PointLandmarkKind;
  pointId: number;
  regionId: RegionId;
}
