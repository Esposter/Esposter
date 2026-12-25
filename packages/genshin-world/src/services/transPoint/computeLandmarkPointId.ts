import { parsePointLandmarkId } from "#src/services/world/parsePointLandmarkId";

// The open world's scene point a landmark's first unlock is keyed by. A domain's entrance has none, so its first unlock
// Pays nothing
export const computeLandmarkPointId = (landmarkId: string): number | undefined =>
  parsePointLandmarkId(landmarkId)?.pointId;
