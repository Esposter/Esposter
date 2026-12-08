import type { MapPointPlace } from "#src/models/genshinAssets/points/MapPointPlace";
import type { EnemyCamp, EnemyKindId } from "genshin-world";

import { clusterEnemyMarks } from "#src/services/genshinAssets/camps/clusterEnemyMarks";
import { CAMP_CLUSTER_DISTANCE, CAMP_LEVEL } from "#src/services/genshinAssets/camps/constants";
import { getOrCreate, takeOne } from "@esposter/shared";

// A region's camps from its enemy marks, each mark an enemy at its position with the estimated level. Marks are grouped
// By the area they stand in, so a camp never spans two areas, and a mark in no area is left out. Camps are named by
// Their region and their lowest enemy's id, so a camp keeps its name while its enemies stay together, and no enemy has
// A patrol yet
export const buildEnemyCamps = (
  region: string,
  places: readonly MapPointPlace<EnemyKindId>[],
  areaIdAt: (x: number, z: number) => string | undefined,
): EnemyCamp[] => {
  const areaPlacesMap = new Map<string, MapPointPlace<EnemyKindId>[]>();
  for (const place of places) {
    const areaId = areaIdAt(place.position.x, place.position.z);
    if (areaId !== undefined) getOrCreate(areaPlacesMap, areaId, () => []).push(place);
  }
  return [...areaPlacesMap]
    .flatMap(([areaId, areaPlaces]) =>
      clusterEnemyMarks(areaPlaces, CAMP_CLUSTER_DISTANCE).map((camp) => ({ areaId, camp })),
    )
    .map(({ areaId, camp }) => ({
      areaId,
      id: `${region}-camp-${takeOne(camp.map(({ id }) => id).toSorted())}`,
      members: camp.map(({ id, kind, position }) => ({
        enemyKindId: kind,
        id,
        level: CAMP_LEVEL,
        patrol: [],
        position: { x: position.x, z: position.z },
      })),
    }));
};
