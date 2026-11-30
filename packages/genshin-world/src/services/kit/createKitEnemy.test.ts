import type { Enemy } from "#src/models/enemy/Enemy";
import type { EnemyTables } from "#src/models/enemy/EnemyTables";

import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { describe } from "vitest";

// An enemy of the camp member's kind, standing at a position with no hit on it yet
export const createKitEnemy = (enemyTables: EnemyTables, position: { x: number; z: number }): Enemy =>
  createEnemy(enemyTables, [], { ...ENEMY_CAMP_MEMBER, position }, "");

describe.todo("createKitEnemy");
