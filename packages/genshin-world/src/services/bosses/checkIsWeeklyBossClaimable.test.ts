import { checkIsWeeklyBossClaimable } from "#src/services/bosses/checkIsWeeklyBossClaimable";
import { now, weeklyReset } from "#src/services/time/constants.test";
import { describe, expect, test } from "vitest";

describe(checkIsWeeklyBossClaimable, () => {
  test("a second claim of a weekly boss in the same week is refused", () => {
    expect.hasAssertions();

    expect(checkIsWeeklyBossClaimable([weeklyReset.add({ hours: 24 })], now)).toBe(false);
  });

  test("a weekly boss's claim is available again after the weekly reset", () => {
    expect.hasAssertions();

    expect(checkIsWeeklyBossClaimable([weeklyReset.subtract({ hours: 24 * 7 })], now)).toBe(true);
    expect(checkIsWeeklyBossClaimable([], now)).toBe(true);
  });
});
