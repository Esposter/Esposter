import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { readLevelCoefficientTables } from "#src/services/combat/readLevelCoefficientTables";
import { describe } from "vitest";

// The level coefficients a kit's suite prices its reactions and shields by, read from the published game data
export const levelCoefficientTables = await readLevelCoefficientTables(GAME_DATA_LOCAL_BASE_URL);

describe.todo("levelCoefficientTables");
