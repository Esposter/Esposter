import type { WorldLevelRow } from "#src/models/adventureRank/WorldLevelRow";
import type { Enemy } from "#src/models/enemy/Enemy";
import type { EnemyCampMember } from "#src/models/enemy/EnemyCampMember";
import type { EnemyTables } from "#src/models/enemy/EnemyTables";

import { EnemyState } from "#src/models/enemy/EnemyState";
import { EnemyType } from "#src/models/enemy/EnemyType";
import { computeSpawnLevel } from "#src/services/adventureRank/computeSpawnLevel";
import { createElementalState } from "#src/services/combat/aura/createElementalState";
import { computeEnemyStats } from "#src/services/enemy/computeEnemyStats";
import { getEnemyKind } from "#src/services/enemy/getEnemyKind";
import { getEnemyKindTraits } from "#src/services/enemy/getEnemyKindTraits";
import { PoiseTypeSettingsMap } from "#src/services/enemy/PoiseTypeSettingsMap";

// A camp member as it spawns under a World Level: idle at its spawn, its health and poise full, no element on it and no
// Hit yet, at the level its World Level raises it to
export const createEnemy = (
  { enemyKindMap, enemyLevelCurves }: EnemyTables,
  worldLevelRows: readonly WorldLevelRow[],
  { enemyKindId, id, level, patrol, position }: EnemyCampMember,
  campId: string,
  worldLevel = 0,
): Enemy => {
  const spawnLevel = computeSpawnLevel(worldLevelRows, level, worldLevel);
  const enemyKind = getEnemyKind(enemyKindMap, enemyKindId);
  const { maxHealth } = computeEnemyStats(enemyLevelCurves, enemyKind, spawnLevel);
  const traits = getEnemyKindTraits(enemyKindMap, enemyKindId);
  const { length } = PoiseTypeSettingsMap[traits.poiseType];
  const { shieldHealthFraction } = traits;
  const shieldHealth = shieldHealthFraction === undefined ? undefined : maxHealth * shieldHealthFraction;
  // A boss is immune to Frozen, which a common enemy is not
  const isFrozenImmune = enemyKind.enemyType === EnemyType.Boss;
  return {
    attackCooldownSeconds: 0,
    campId,
    droppedThresholdCount: 0,
    elementalNodePulsesLeft: 0,
    elementalReactions: [],
    elementalState: createElementalState(isFrozenImmune),
    enemyFamily: enemyKind.enemyFamily,
    enemyKindId,
    heading: 0,
    health: maxHealth,
    hitSeconds: Infinity,
    home: { ...position },
    id,
    internalCooldownMap: new Map(),
    isEnraged: false,
    level: spawnLevel,
    maxHealth,
    moondriftHarmonyHits: [],
    moveIndex: 0,
    patrol,
    patrolIndex: 0,
    poise: length,
    poiseBrokenSeconds: 0,
    position: { ...position },
    shield: shieldHealth === undefined ? undefined : { health: shieldHealth, maxHealth: shieldHealth },
    state: EnemyState.Idle,
    stateSeconds: 0,
    statuses: [],
    traits,
  };
};
