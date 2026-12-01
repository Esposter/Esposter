import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { readResinParam } from "#src/services/originalResin/readResinParam";
import { describe } from "vitest";

// The Original Resin constants as the game's constant table holds them, read once for every suite that prices resin
export const resinParam = await readResinParam(GAME_DATA_LOCAL_BASE_URL);

describe.todo("constants");
