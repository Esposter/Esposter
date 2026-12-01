import type { ArtifactDropTables } from "#src/models/chest/ArtifactDropTables";
import type { ChestKind } from "#src/models/chest/ChestKind";
import type { DroppedItem } from "#src/models/enemy/DroppedItem";

import { ChestDropPoolMap } from "#src/services/chest/ChestDropPoolMap";
import { rollArtifactDrop } from "#src/services/chest/rollArtifactDrop";
import { drawRangeCount } from "#src/services/reward/drawRangeCount";
import { takeRandom } from "@esposter/shared";

// What one opening of a chest of a kind pours out: one weapon picked from its pool when the pool names any, one
// Artifact of the sets its pool names, and each material's count rolled within its range, a material that rolls none
// Left out
export const rollChestDrops = (
  kind: ChestKind,
  random: () => number,
  { artifactMainAffixPools, artifactRarityDataMap, reliquarySets }: ArtifactDropTables,
): DroppedItem[] => {
  const pool = ChestDropPoolMap[kind];
  if (!pool) return [];
  const weapons: DroppedItem[] =
    pool.weaponItemIds.length === 0 ? [] : [{ count: 1, itemId: takeRandom(pool.weaponItemIds, random) }];
  const artifacts = rollArtifactDrop(
    reliquarySets.filter(({ id }) => pool.artifactSetIds.includes(id)),
    random,
    { artifactMainAffixPools, artifactRarityDataMap },
  );
  const materials = pool.materials.flatMap(({ count, itemId }) => {
    const drawnCount = drawRangeCount(count, random);
    return drawnCount > 0 ? [{ count: drawnCount, itemId }] : [];
  });
  return [...weapons, ...artifacts, ...materials];
};
