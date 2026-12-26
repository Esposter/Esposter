import type { DomainEntrancePlace } from "#src/models/genshinAssets/domains/DomainEntrancePlace";
import type { ExcelDungeonEntryRow } from "#src/models/genshinAssets/domains/ExcelDungeonEntryRow";
import type { DumpedScenePoint } from "#src/models/genshinAssets/world/DumpedScenePoint";

import {
  DOMAIN_ENTRANCE_AREA_FIELD,
  DOMAIN_ENTRANCE_TITLE_FIELD,
  EFFECT_ENTRANCE_GADGET_ID,
} from "#src/services/genshinAssets/domains/constants";
import { getDomainEntryKind } from "#src/services/genshinAssets/domains/getDomainEntryKind";
import { getLandmarkModelId } from "#src/services/genshinAssets/landmarks/getLandmarkModelId";
import {
  SCENE_POINT_GADGET_FIELD,
  SCENE_POINT_STAND_FIELDS,
  SCENE_POINT_TRANSPORT_FIELDS,
} from "#src/services/genshinAssets/shared/constants";
import { toScenePlace } from "#src/services/genshinAssets/world/toScenePlace";
import { GameTextKey } from "genshin-text";
import { LandmarkKind } from "genshin-world/definitions";
import { z } from "zod";

// A domain entrance as its scene point places it: the entrance at the point's own place, and a jump landing at its
// Transport place. Its game area is the level-one area the point stands in, 0 where the point holds none, and its name
// Is the title text id the point holds, where one naming no game text key is refused rather than guessed. An entry
// Naming no domain, or whose point is missing or holds no place, gives none. It is drawn as its gadget's model, where
// The game stands one there and not an effect alone
export const toDomainEntrance = (
  entry: ExcelDungeonEntryRow,
  point: DumpedScenePoint | undefined,
): DomainEntrancePlace | undefined => {
  const domainKind = getDomainEntryKind(entry);
  if (domainKind === undefined || point === undefined) return undefined;
  const arrival = toScenePlace(point, SCENE_POINT_TRANSPORT_FIELDS);
  const stand = toScenePlace(point, SCENE_POINT_STAND_FIELDS);
  if (!arrival || !stand) return undefined;
  const area = point[DOMAIN_ENTRANCE_AREA_FIELD];
  const gadgetId = point[SCENE_POINT_GADGET_FIELD];
  return {
    arrival,
    domainKind,
    entryId: entry.id,
    gameAreaId: typeof area === "number" ? area : 0,
    id: `domain-entrance-${entry.id}`,
    kind: LandmarkKind.DomainEntrance,
    ...(gadgetId !== EFFECT_ENTRANCE_GADGET_ID && { modelId: getLandmarkModelId(gadgetId) }),
    stand,
    titleTextKey: z.enum(GameTextKey).parse(point[DOMAIN_ENTRANCE_TITLE_FIELD]),
  };
};
