import type { ReputationCity } from "#src/models/reputation/ReputationCity";

import { BOUNTY_REWARD } from "#src/services/reputation/constants.test";
import { takeReputationBounty } from "#src/services/reputation/takeReputationBounty";
import { describe, expect, test } from "vitest";

describe(takeReputationBounty, () => {
  const CITY: ReputationCity = {
    bounties: [{ difficulty: "HUNTING_DIFFICULTY_EASY", id: 1, regionId: 101, reward: BOUNTY_REWARD }],
    bountyTargets: [{ difficulty: "HUNTING_DIFFICULTY_EASY", enemyKindIds: [20_101, 20_102] }],
    explores: [],
    huntingRegions: [{ center: [10, 20, 30], id: 101, radius: 100 }],
    levels: [],
    quests: [],
    requests: [],
  };

  test("a bounty taken at level two spawns a target the roll draws, and not at level one", () => {
    expect.hasAssertions();

    expect(takeReputationBounty(CITY, 2, 1, 0)).toStrictEqual({
      bountyId: 1,
      isTargetDefeated: false,
      regionId: 101,
      spawn: [10, 20, 30],
      targetEnemyKindId: 20_101,
    });
    expect(takeReputationBounty(CITY, 2, 1, 0.99)).toStrictEqual({
      bountyId: 1,
      isTargetDefeated: false,
      regionId: 101,
      spawn: [10, 20, 30],
      targetEnemyKindId: 20_102,
    });
    expect(takeReputationBounty(CITY, 1, 1, 0)).toBeUndefined();
  });
});
