import { BlossomKind } from "#src/models/originalResin/BlossomKind";
import { BlossomClaimResinMap } from "#src/services/originalResin/BlossomClaimResinMap";
import { computeBlossomClaimResin } from "#src/services/originalResin/computeBlossomClaimResin";
import {
  WEEKLY_BOSS_CHEAP_CLAIMS,
  WEEKLY_BOSS_CHEAP_RESIN,
  WEEKLY_BOSS_RESIN,
} from "#src/services/originalResin/constants";
import { describe, expect, test } from "vitest";

describe(computeBlossomClaimResin, () => {
  test("a weekly boss's first claims in the week cost the cheap price, and the claims after them the full price", () => {
    expect.hasAssertions();

    expect(computeBlossomClaimResin(BlossomKind.WeeklyBoss, 0)).toBe(WEEKLY_BOSS_CHEAP_RESIN);
    expect(computeBlossomClaimResin(BlossomKind.WeeklyBoss, WEEKLY_BOSS_CHEAP_CLAIMS - 1)).toBe(
      WEEKLY_BOSS_CHEAP_RESIN,
    );
    expect(computeBlossomClaimResin(BlossomKind.WeeklyBoss, WEEKLY_BOSS_CHEAP_CLAIMS)).toBe(WEEKLY_BOSS_RESIN);
  });

  test("a ley line, a domain and a normal boss cost their table's price a claim", () => {
    expect.hasAssertions();

    expect(computeBlossomClaimResin(BlossomKind.LeyLine, 0)).toBe(BlossomClaimResinMap[BlossomKind.LeyLine]);
    expect(computeBlossomClaimResin(BlossomKind.Domain, 0)).toBe(BlossomClaimResinMap[BlossomKind.Domain]);
    expect(computeBlossomClaimResin(BlossomKind.NormalBoss, 0)).toBe(BlossomClaimResinMap[BlossomKind.NormalBoss]);
  });
});
