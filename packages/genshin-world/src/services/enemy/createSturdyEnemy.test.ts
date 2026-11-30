import type { Enemy } from "#src/models/enemy/Enemy";
import type { EnemyTables } from "#src/models/enemy/EnemyTables";

import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { describe } from "vitest";

export const STURDY_HEALTH = 1e9;

// The camp member standing at the origin, sturdy so a hit is not clamped to the health the camp member starts with
export const createSturdyEnemy = (enemyTables: EnemyTables): Enemy => ({
  ...createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, ""),
  health: STURDY_HEALTH,
  maxHealth: STURDY_HEALTH,
});

describe.todo("createSturdyEnemy");
