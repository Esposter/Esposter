import type { TransPointReward } from "#src/models/transPoint/TransPointReward";

import { GameDataKeys } from "#src/generated/gameDataKeys";
import { transPointRewardSchema } from "#src/models/transPoint/TransPointReward";
import { readGameData } from "#src/services/data/readGameData";
import { z } from "zod";

// The open world's transport point rewards, the slice `pnpm -C scripts genshin:assets trans-points` writes
export const readOpenWorldTransPointRewards = (gameDataBaseUrl: string): Promise<TransPointReward[]> =>
  readGameData(gameDataBaseUrl, GameDataKeys.transPoints.scene3, z.array(transPointRewardSchema));
