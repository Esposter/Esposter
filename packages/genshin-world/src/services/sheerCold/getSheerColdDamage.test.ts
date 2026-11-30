import { getSheerColdDamage } from "#src/services/sheerCold/getSheerColdDamage";
import { describe, expect, test } from "vitest";

describe(getSheerColdDamage, () => {
  test("deal its share of max HP and the flat amount for each interval", () => {
    expect.hasAssertions();

    // Two intervals at 160 HP each: 1% of the 1000 max HP and 150 HP flat
    expect(getSheerColdDamage(2, 1000)).toBeCloseTo(320);
  });
});
