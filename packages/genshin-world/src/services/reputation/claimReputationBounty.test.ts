import type { ReputationBountyHunt } from "#src/models/reputation/ReputationBountyHunt";

import { claimReputationBounty } from "#src/services/reputation/claimReputationBounty";
import { BOUNTY_REWARD, CITY } from "#src/services/reputation/constants.test";
import { describe, expect, test } from "vitest";

describe(claimReputationBounty, () => {
  const HUNT: ReputationBountyHunt = {
    bountyId: 1,
    isTargetDefeated: false,
    regionId: 101,
    spawn: [0, 0, 0],
    targetEnemyKindId: 20_101,
  };

  test("a bounty cannot be claimed before its target is defeated", () => {
    expect.hasAssertions();

    expect(claimReputationBounty(CITY, HUNT)).toBeUndefined();
    expect(claimReputationBounty(CITY, { ...HUNT, isTargetDefeated: true })).toStrictEqual(BOUNTY_REWARD);
  });
});
