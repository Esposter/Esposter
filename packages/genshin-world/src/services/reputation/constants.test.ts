import type { ReputationBountyHunt } from "#src/models/reputation/ReputationBountyHunt";
import type { ReputationCity } from "#src/models/reputation/ReputationCity";
import type { ReputationReward } from "#src/models/reputation/ReputationReward";

import { EnemyKindId } from "#src/models/enemy/EnemyKindId";
import { describe } from "vitest";

// The hunt a taken bounty's camp and its defeat are both read against, its target standing at the spawn point
export const HUNT: ReputationBountyHunt = {
  bountyId: 3,
  isTargetDefeated: false,
  regionId: 7,
  spawn: [100, 0, 200],
  targetEnemyKindId: EnemyKindId.HilichurlFighter,
};
// The reward a request pays, and the one a bounty pays, each its experience and its items
export const REWARD: ReputationReward = { exp: 80, items: [{ count: 20_000, id: 202 }] };
export const BOUNTY_REWARD: ReputationReward = { exp: 120, items: [{ count: 20_000, id: 202 }] };
// The city a bounty is taken in, with its one easy bounty at the hunt's region and the reward the bounty pays
export const CITY: ReputationCity = {
  bounties: [{ difficulty: "HUNTING_DIFFICULTY_EASY", id: 1, regionId: 101, reward: BOUNTY_REWARD }],
  bountyTargets: [],
  explores: [],
  huntingRegions: [],
  levels: [],
  quests: [],
  requests: [],
};

describe.todo("constants");
