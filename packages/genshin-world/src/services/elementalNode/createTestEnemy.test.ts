import { enemyTables } from "#src/services/elementalNode/enemyTables.test";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { describe } from "vitest";

export const createTestEnemy = () => createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");

describe.todo("createTestEnemy");
