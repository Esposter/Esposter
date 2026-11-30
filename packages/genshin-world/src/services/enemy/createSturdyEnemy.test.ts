import type { Enemy } from "#src/models/enemy/Enemy";
import type { EnemyTables } from "#src/models/enemy/EnemyTables";

import { ENEMY_CAMP_MEMBER, STURDY_HEALTH } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { describe } from "vitest";

// The camp member standing along x, sturdy so a hit is not clamped to the health the camp member starts with
export const createSturdyEnemy = (enemyTables: EnemyTables, x = 0): Enemy => ({
  ...createEnemy(enemyTables, [], { ...ENEMY_CAMP_MEMBER, position: { x, z: 0 } }, ""),
  health: STURDY_HEALTH,
  maxHealth: STURDY_HEALTH,
});

describe.todo("createSturdyEnemy");
