import type { TransPointUnlock } from "#src/models/transPoint/TransPointUnlock";

import { GameDataKeys } from "#src/generated/gameDataKeys";
import { transPointUnlockSchema } from "#src/models/transPoint/TransPointUnlock";
import { readGameData } from "#src/services/data/readGameData";
import { z } from "zod";

// The open world's transport point unlocks, the slice `pnpm -C scripts genshin:assets trans-points` writes
export const readOpenWorldTransPointUnlocks = (gameDataBaseUrl: string): Promise<TransPointUnlock[]> =>
  readGameData(gameDataBaseUrl, GameDataKeys.transPoints.unlock, z.array(transPointUnlockSchema));
