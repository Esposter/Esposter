import type { AuraType } from "#src/models/combat/AuraType";
import type { Enemy } from "#src/models/enemy/Enemy";
import type { EnemyTables } from "#src/models/enemy/EnemyTables";

import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { describe } from "vitest";

// An enemy under the aura given, or under none
export const createEnemyUnder = (enemyTables: EnemyTables, auraType?: AuraType): Enemy => {
  const enemy = createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");
  if (auraType !== undefined)
    enemy.elementalState.auraTypeAuraMap.set(auraType, { decayRate: 0, gauge: 1, isImmutable: false });
  return enemy;
};

describe.todo("createEnemyUnder");
