import type { Enemy } from "#src/models/enemy/Enemy";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { ENEMY_CAMP_MEMBER } from "#src/services/enemy/constants.test";
import { createEnemy } from "#src/services/enemy/createEnemy";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { describe } from "vitest";

const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);

// The enemy a weapon passive's suite strikes, built from the game's enemy tables
export const createWeaponEnemy = (): Enemy => createEnemy(enemyTables, [], ENEMY_CAMP_MEMBER, "");

describe.todo("createWeaponEnemy");
