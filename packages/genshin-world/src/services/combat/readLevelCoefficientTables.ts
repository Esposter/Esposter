import type { LevelCoefficientTables } from "#src/models/combat/LevelCoefficientTables";

import { GameDataKeys } from "#src/generated/gameDataKeys";
import { levelCoefficientSchema } from "#src/models/combat/LevelCoefficient";
import { toLevelCoefficientTables } from "#src/services/combat/toLevelCoefficientTables";
import { readGameData } from "#src/services/data/readGameData";
import { z } from "zod";

// The level coefficients `pnpm -C scripts genshin:assets stats` publishes from the game's element coefficient table
export const readLevelCoefficientTables = async (gameDataBaseUrl: string): Promise<LevelCoefficientTables> =>
  toLevelCoefficientTables(
    await readGameData(gameDataBaseUrl, GameDataKeys.stats.levelCoefficients, z.array(levelCoefficientSchema)),
  );
