import type { ExcelRewardRow } from "#src/models/genshinAssets/rewards/ExcelRewardRow";

import { toReputationReward } from "#src/services/genshinAssets/reputation/toReputationReward";
import { readReward } from "#src/services/genshinAssets/rewards/readReward";

// A reward read by its id and split into the Reputation EXP its nation's item pays and the items it also gives
export const readReputationReward = (
  rewardMap: ReadonlyMap<number, ExcelRewardRow>,
  rewardId: number,
  named: string,
  reputationItemId: number,
) => toReputationReward(readReward(rewardMap, rewardId, named), reputationItemId);
