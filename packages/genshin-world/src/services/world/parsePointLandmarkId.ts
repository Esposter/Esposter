import type { PointLandmarkKind } from "#src/models/world/PointLandmarkKind";
import type { PointLandmarkName } from "#src/models/world/PointLandmarkName";

import { checkIsRegionId } from "#src/services/shared/checkIsRegionId";
import { PointLandmarkKindIdWordMap } from "#src/services/world/PointLandmarkKindIdWordMap";

const wordKindMap: ReadonlyMap<string, PointLandmarkKind> = new Map(
  Object.entries(PointLandmarkKindIdWordMap).map(([kind, word]) => [word, kind]),
);
const POINT_LANDMARK_ID_REGEX = new RegExp(
  `^(?<regionId>.+)-(?<word>${[...wordKindMap.keys()].join("|")})-(?<pointId>\\d+)$`,
  "u",
);
// What a landmark's id says of it, so a save that holds the id alone knows its region, its kind and its scene point
// With no region loaded. Undefined for a landmark at no transport point, such as a domain's entrance or a tree
export const parsePointLandmarkId = (landmarkId: string): PointLandmarkName | undefined => {
  const { pointId, regionId = "", word = "" } = POINT_LANDMARK_ID_REGEX.exec(landmarkId)?.groups ?? {};
  const kind = wordKindMap.get(word);
  return kind && checkIsRegionId(regionId) ? { kind, pointId: Number(pointId), regionId } : undefined;
};
