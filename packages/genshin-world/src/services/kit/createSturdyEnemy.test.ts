import type { Enemy } from "#src/models/enemy/Enemy";
import type { EnemyTables } from "#src/models/enemy/EnemyTables";

import { STURDY_HEALTH } from "#src/services/kit/constants.test";
import { createKitEnemy } from "#src/services/kit/createKitEnemy.test";
import { describe } from "vitest";

// An enemy at a position along x, with a health no damage a suite deals runs out
export const createSturdyEnemy = (enemyTables: EnemyTables, x: number): Enemy => ({
  ...createKitEnemy(enemyTables, { x, z: 0 }),
  health: STURDY_HEALTH,
  maxHealth: STURDY_HEALTH,
});

describe.todo("createSturdyEnemy");
