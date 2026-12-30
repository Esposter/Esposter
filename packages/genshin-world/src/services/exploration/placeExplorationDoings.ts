import type { ExplorationArea } from "#src/models/exploration/ExplorationArea";
import type { ExplorationDoing } from "#src/models/exploration/ExplorationDoing";
import type { PlacedDoing } from "#src/models/exploration/PlacedDoing";
import type { Catalogue } from "#src/models/world/Catalogue";

import { ExplorationKindWeightMap } from "#src/services/exploration/ExplorationKindWeightMap";
import { createAreaFinder } from "#src/services/map/createAreaFinder";

// Adds each placed doing to the area its point stands in, weighted by its kind.
// A placed doing standing in none of the areas adds to none.
// So the four level-one areas count only what stands in them.
export const placeExplorationDoings = (
  areas: readonly ExplorationArea[],
  catalogue: Catalogue,
  placedDoings: readonly PlacedDoing[],
): ExplorationArea[] => {
  const findArea = createAreaFinder(catalogue);
  const placed = placedDoings.flatMap(({ id, kind, position }) => {
    const areaId = findArea(position.x, position.z)?.id;
    if (areaId === undefined) return [];
    const doing: ExplorationDoing = { id, kind, weight: ExplorationKindWeightMap[kind] };
    return [{ areaId, doing }];
  });
  return areas.map((area) => ({
    ...area,
    doings: [...area.doings, ...placed.filter(({ areaId }) => areaId === area.areaId).map(({ doing }) => doing)],
  }));
};
