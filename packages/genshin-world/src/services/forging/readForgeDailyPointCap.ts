import { readGameData } from "#src/services/data/readGameData";
import { z } from "zod";

// The most forge points a game day holds, a game constant that `pnpm -C scripts genshin:assets forging` publishes
export const readForgeDailyPointCap = (gameDataBaseUrl: string): Promise<number> =>
  readGameData(gameDataBaseUrl, "forging/dailyPointCap", z.int().positive());
