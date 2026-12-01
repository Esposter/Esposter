import type { ReputationBountyHunt } from "#src/models/reputation/ReputationBountyHunt";

import { claimWeeklyReputationBounty } from "#src/services/reputation/claimWeeklyReputationBounty";
import { BOUNTY_REWARD, CITY } from "#src/services/reputation/constants.test";
import { now, weeklyReset } from "#src/services/time/constants.test";
import { describe, expect, test } from "vitest";

describe(claimWeeklyReputationBounty, () => {
  const HUNT: ReputationBountyHunt = {
    bountyId: 1,
    isTargetDefeated: true,
    regionId: 101,
    spawn: [0, 0, 0],
    targetEnemyKindId: 20_101,
  };

  test("a claim within the week's limit pays and is counted", () => {
    expect.hasAssertions();

    expect(claimWeeklyReputationBounty(CITY, HUNT, [weeklyReset], now)).toStrictEqual({
      claimedAts: [weeklyReset, now],
      reward: BOUNTY_REWARD,
    });
  });

  test("a bounty whose target stands is not claimed and counts for nothing", () => {
    expect.hasAssertions();

    expect(claimWeeklyReputationBounty(CITY, { ...HUNT, isTargetDefeated: false }, [], now)).toBeUndefined();
  });
});
