import type { SceneTransportPoint } from "#src/models/genshinAssets/world/SceneTransportPoint";

import { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import {
  SCENE_POINT_AREA_FIELD,
  SCENE_POINT_GADGET_FIELD,
  SCENE_POINT_STAND_FIELDS,
  SCENE_POINT_TRANSPORT_FIELDS,
} from "#src/services/genshinAssets/shared/constants";
import { DerivedAssetComponentMap } from "#src/services/genshinAssets/shared/DerivedAssetComponentMap";
import { readScenePointsOfKind } from "#src/services/genshinAssets/world/readScenePointsOfKind";
import { toScenePlace } from "#src/services/genshinAssets/world/toScenePlace";
import { InvalidOperationError, Operation } from "@esposter/shared";

// Every transport point of the scene, the kind Windrise's statue is, since a statue and a waypoint are one kind of
// Point in the dump. A point without both its places is left out, and one without a turn faces zero
export const readSceneTransportPoints = async (): Promise<SceneTransportPoint[]> => {
  const statuePoint = DerivedAssetComponentMap[DerivedAssetComponent.Windrise].world?.points[0];
  if (!statuePoint) throw new InvalidOperationError(Operation.Read, DerivedAssetComponent.Windrise, "has no point");
  const points = await readScenePointsOfKind(statuePoint);
  return points.flatMap(([id, point]): SceneTransportPoint[] => {
    const arrival = toScenePlace(point, SCENE_POINT_TRANSPORT_FIELDS);
    const stand = toScenePlace(point, SCENE_POINT_STAND_FIELDS);
    if (!arrival || !stand) return [];
    const area = point[SCENE_POINT_AREA_FIELD];
    const gadgetId = point[SCENE_POINT_GADGET_FIELD];
    return [{ ...arrival, area: typeof area === "number" ? area : undefined, gadgetId, id, stand }];
  });
};
