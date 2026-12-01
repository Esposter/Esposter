import type { OfferingProgress } from "#src/models/offering/OfferingProgress";
import type { StatueLevel } from "#src/models/statue/StatueLevel";

import { claimStatueLevel } from "#src/services/statue/claimStatueLevel";
import { describe, expect, test } from "vitest";

describe(claimStatueLevel, () => {
  // A region's three levels, which a claim returns as they are
  const LEVELS: StatueLevel[] = [
    { items: [], level: 1, rewards: [], staminaShare: 0 },
    { items: [], level: 2, rewards: [], staminaShare: 0 },
    { items: [], level: 3, rewards: [], staminaShare: 0 },
  ];
  const progress: OfferingProgress<StatueLevel> = { heldCounts: {}, level: 2, levels: LEVELS };

  test("each claim pays the next level reached, one level an action", () => {
    expect.hasAssertions();

    expect(claimStatueLevel(progress, 0)).toStrictEqual({ claimed: LEVELS[0], claimedLevel: 1 });
    expect(claimStatueLevel(progress, 1)).toStrictEqual({ claimed: LEVELS[1], claimedLevel: 2 });
  });

  test("a claim with every reached level already claimed claims none", () => {
    expect.hasAssertions();

    expect(claimStatueLevel(progress, 2)).toStrictEqual({ claimed: undefined, claimedLevel: 2 });
  });
});
