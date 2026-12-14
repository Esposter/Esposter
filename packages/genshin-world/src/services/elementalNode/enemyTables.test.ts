import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { describe } from "vitest";

export const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);

describe.todo("enemyTables");
