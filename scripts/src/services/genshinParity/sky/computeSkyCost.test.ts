import { computeSkyCost } from "#src/services/genshinParity/sky/computeSkyCost";
import { describe, expect, test } from "vitest";

const toReadings = (values: number[]) => values.map((value) => ({ gate: 1, name: "", unit: "", value }));

describe(computeSkyCost, () => {
  const shippedReadings = toReadings([2, 2]);

  test("costs a sky nearer on every reading less than the shipped one", () => {
    expect.hasAssertions();

    const nearer = computeSkyCost(toReadings([1.5, 1.5]), shippedReadings);

    expect(nearer).toBeLessThan(computeSkyCost(shippedReadings, shippedReadings));
  });

  test("costs a sky that trades one reading for another more than the shipped one", () => {
    expect.hasAssertions();

    const traded = computeSkyCost(toReadings([0, 2.2]), shippedReadings);

    expect(traded).toBeGreaterThan(computeSkyCost(shippedReadings, shippedReadings));
  });
});
