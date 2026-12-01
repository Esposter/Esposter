import { now, weeklyReset } from "#src/services/time/constants.test";
import { countWeeklyClaims } from "#src/services/weekly/countWeeklyClaims";
import { describe, expect, test } from "vitest";

describe(countWeeklyClaims, () => {
  test("counts the claims made since the week's reset, one at the reset among them", () => {
    expect.hasAssertions();

    const claimedAts = [weeklyReset.subtract({ minutes: 1 }), weeklyReset, weeklyReset.add({ hours: 24 })];

    expect(countWeeklyClaims(claimedAts, now)).toBe(2);
  });

  test("counts a claim at now, never one made after it", () => {
    expect.hasAssertions();

    expect(countWeeklyClaims([now, now.add({ minutes: 1 })], now)).toBe(1);
  });

  test("counts none when no claim was made this week, a claim from last week not among them", () => {
    expect.hasAssertions();

    expect(countWeeklyClaims([], now)).toBe(0);
    expect(countWeeklyClaims([weeklyReset.subtract({ hours: 24 * 7 })], now)).toBe(0);
  });
});
