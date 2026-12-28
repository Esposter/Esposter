import type { WorldPlace } from "#src/models/genshinAssets/world/WorldPlace";
import type { WorldPlacement } from "#src/models/genshinAssets/world/WorldPlacement";
import type { WorldStreamPrefab } from "#src/models/genshinAssets/world/WorldStreamPrefab";

import { composePlace } from "#src/services/genshinAssets/world/composePlace";
import { toWorldQuaternion } from "#src/services/genshinAssets/world/toWorldQuaternion";

// Every place a stream's placements set one of its prefabs down: each place of the prefab's own, or, for a part of a
// Module group, the part's place in each place of the group
export const toPrefabPlaces = (
  placements: readonly WorldPlacement[],
  { part, prefabId }: Pick<WorldStreamPrefab, "part" | "prefabId">,
): WorldPlace[] =>
  placements
    .filter((placement) => placement.prefabId === prefabId)
    .map(({ position, rotation, scale, values }) => {
      const place: WorldPlace = { position, rotation: toWorldQuaternion(rotation), scale, ...(values && { values }) };
      return part ? composePlace(place, part) : place;
    });
