import { BlossomKind } from "#src/models/originalResin/BlossomKind";
import { BlossomClaimResinMap } from "#src/services/originalResin/BlossomClaimResinMap";
import { computeBlossomClaimOffers } from "#src/services/originalResin/computeBlossomClaimOffers";
import { CONDENSED_RESIN_CLAIM_COUNT, WEEKLY_BOSS_CHEAP_RESIN } from "#src/services/originalResin/constants";
import { describe, expect, test } from "vitest";

describe(computeBlossomClaimOffers, () => {
  test("a ley line or a domain offers one claim, two claims at twice the price, or a Condensed Resin for its three", () => {
    expect.hasAssertions();

    const claimResin = BlossomClaimResinMap[BlossomKind.LeyLine];
    const offers = [
      { claimCount: 1, condensedResinCount: 0, resin: claimResin },
      { claimCount: 2, condensedResinCount: 0, resin: 2 * claimResin },
      { claimCount: CONDENSED_RESIN_CLAIM_COUNT, condensedResinCount: 1, resin: 0 },
    ];

    expect(computeBlossomClaimOffers(BlossomKind.LeyLine, 0)).toStrictEqual(offers);
    expect(computeBlossomClaimOffers(BlossomKind.Domain, 0)).toStrictEqual(offers);
  });

  test("a normal boss offers one claim only, and a weekly boss its one claim at the price of its week", () => {
    expect.hasAssertions();

    expect(computeBlossomClaimOffers(BlossomKind.NormalBoss, 0)).toStrictEqual([
      { claimCount: 1, condensedResinCount: 0, resin: BlossomClaimResinMap[BlossomKind.NormalBoss] },
    ]);
    expect(computeBlossomClaimOffers(BlossomKind.WeeklyBoss, 0)).toStrictEqual([
      { claimCount: 1, condensedResinCount: 0, resin: WEEKLY_BOSS_CHEAP_RESIN },
    ]);
  });
});
