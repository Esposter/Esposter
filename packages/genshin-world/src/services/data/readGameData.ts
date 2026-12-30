import type { GameDataKey } from "#src/generated/gameDataKeys";
import type { z } from "zod";

import { readGameDataOpener } from "#src/services/data/readGameDataOpener";

// A record read by its key (`readGameDataOpener`) and parsed by its schema as it arrives, a copy for each caller
export const readGameData = async <T>(gameDataBaseUrl: string, key: GameDataKey, schema: z.ZodType<T>): Promise<T> => {
  const openRecord = await readGameDataOpener(gameDataBaseUrl, key, schema);
  return openRecord();
};
