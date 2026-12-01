import type { NormalBossTrounceBlossom } from "#src/models/bosses/NormalBossTrounceBlossom";
import type { WeeklyBossTrounceBlossom } from "#src/models/bosses/WeeklyBossTrounceBlossom";

import { BlossomKind } from "#src/models/originalResin/BlossomKind";
import { checkIsTrounceBlossomClaimable } from "#src/services/bosses/checkIsTrounceBlossomClaimable";
import { now, weeklyReset } from "#src/services/time/constants.test";
import { describe, expect, test } from "vitest";

describe(checkIsTrounceBlossomClaimable, () => {
  const place = { x: 1, z: 2 };
  const UNIQUE_DROP_ID = 9001;

  test("a normal boss's blossom is claimable only until it is claimed", () => {
    expect.hasAssertions();

    const blossom: NormalBossTrounceBlossom = {
      claimedAts: [],
      kind: BlossomKind.NormalBoss,
      place,
      uniqueDropId: UNIQUE_DROP_ID,
    };

    expect(checkIsTrounceBlossomClaimable(blossom, now)).toBe(true);
    expect(checkIsTrounceBlossomClaimable({ ...blossom, claimedAts: [now] }, now)).toBe(false);
  });

  test("a weekly boss's blossom is claimable again after the weekly reset", () => {
    expect.hasAssertions();

    const blossom: WeeklyBossTrounceBlossom = { claimedAts: [], kind: BlossomKind.WeeklyBoss, place };

    expect(checkIsTrounceBlossomClaimable({ ...blossom, claimedAts: [weeklyReset.add({ hours: 24 })] }, now)).toBe(
      false,
    );
    expect(
      checkIsTrounceBlossomClaimable({ ...blossom, claimedAts: [weeklyReset.subtract({ hours: 24 * 7 })] }, now),
    ).toBe(true);
  });
});
