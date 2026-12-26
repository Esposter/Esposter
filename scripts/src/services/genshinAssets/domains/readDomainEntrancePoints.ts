import type { DumpedScenePoint } from "#src/models/genshinAssets/world/DumpedScenePoint";

import { DOMAIN_ENTRANCE_AREA_FIELD, DOMAIN_ENTRANCE_POINT } from "#src/services/genshinAssets/domains/constants";
import { SCENE_POINT_FILE, SCENE_POINT_STAND_FIELDS } from "#src/services/genshinAssets/shared/constants";
import { readScenePointsOfKind } from "#src/services/genshinAssets/world/readScenePointsOfKind";
import { InvalidOperationError, Operation } from "@esposter/shared";

// Every point the challenge domains' entrances stand at, of the entrances' kind, each by its id. A dump that renamed
// The transport place, the point's own place or the area would hold none, so it is refused rather than read as a scene
// With no entrances, or with entrances in no area
export const readDomainEntrancePoints = async (): Promise<Record<string, DumpedScenePoint>> => {
  const points = await readScenePointsOfKind(DOMAIN_ENTRANCE_POINT);
  const holdsField: [string, (value: unknown) => boolean][] = [
    [DOMAIN_ENTRANCE_POINT.position, (value) => typeof value === "object"],
    [SCENE_POINT_STAND_FIELDS.position, (value) => typeof value === "object"],
    [DOMAIN_ENTRANCE_AREA_FIELD, (value) => value !== undefined],
  ];
  for (const [field, isHeld] of holdsField)
    if (!points.some(([, point]) => isHeld(point[field])))
      throw new InvalidOperationError(Operation.Read, SCENE_POINT_FILE, `has no point holding ${field}`);
  return Object.fromEntries(points);
};
