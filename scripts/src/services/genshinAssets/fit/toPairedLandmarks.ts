import type { InteractiveMapPoint } from "#src/models/genshinAssets/points/InteractiveMapPoint";
import type { SimilarityTransform } from "#src/models/genshinAssets/points/SimilarityTransform";
import type { SceneTransportPoint } from "#src/models/genshinAssets/world/SceneTransportPoint";
import type { GroundPoint } from "genshin-engine";
import type { PointLandmark, PointLandmarkKind, RegionId } from "genshin-world";

import { findAreaId } from "#src/services/genshinAssets/fit/findAreaId";
import { getLandmarkModelId } from "#src/services/genshinAssets/landmarks/getLandmarkModelId";
import { GROUND_LAYER, INTERACTIVE_MAP_FIT_BAR } from "#src/services/genshinAssets/points/constants";
import { matchPairs } from "#src/services/genshinAssets/points/matchPairs";
import { PointLandmarkKindLabelIdMap } from "#src/services/genshinAssets/points/PointLandmarkKindLabelIdMap";
import { toLandmarkPlace } from "#src/services/genshinAssets/shared/toLandmarkPlace";
import { toPointLandmarkId } from "genshin-world/definitions";

// The landmarks of one kind the official map labels on the ground, each paired with a transport point of the scene
// Within the fit's bar, drawn as its gadget's model and standing at that point's own place, a jump to it landing at the
// Point's arrival: each place
// And turn carried round the origin as the region's other places are, its id naming the region, the kind and the point,
// Which the first-unlock rewards are keyed by too. A map point of another label or on an underground layer, and a
// Transport point no label pairs with, give none
export const toPairedLandmarks = ({
  areas,
  getFloorOffset,
  kind,
  mapPoints,
  origin,
  region,
  transform,
  transportPoints,
}: {
  areas: readonly { id: string; outline: readonly GroundPoint[] }[];
  getFloorOffset: (height: number, place: GroundPoint) => number;
  kind: PointLandmarkKind;
  mapPoints: readonly InteractiveMapPoint[];
  origin: readonly [number, number, number];
  region: RegionId;
  transform: SimilarityTransform;
  transportPoints: readonly SceneTransportPoint[];
}): PointLandmark[] => {
  const labelId = PointLandmarkKindLabelIdMap[kind];
  const labelled = mapPoints.filter(({ label_id, z_level }) => label_id === labelId && z_level === GROUND_LAYER);
  const pairedIndexes = new Set(
    matchPairs(
      labelled.map(({ x_pos, y_pos }) => ({ x: x_pos, z: y_pos })),
      transportPoints.map(({ position }) => position),
      transform,
      INTERACTIVE_MAP_FIT_BAR,
    ).map(({ toIndex }) => toIndex),
  );
  return transportPoints
    .filter((_value, index) => pairedIndexes.has(index))
    .map((point) => {
      const stand = toLandmarkPlace(point.stand, origin, getFloorOffset);
      return {
        ...stand,
        areaId: findAreaId(areas, stand.position),
        arrival: toLandmarkPlace(point, origin, getFloorOffset),
        id: toPointLandmarkId({ kind, pointId: Number(point.id), regionId: region }),
        kind,
        modelId: getLandmarkModelId(point.gadgetId),
      };
    });
};
