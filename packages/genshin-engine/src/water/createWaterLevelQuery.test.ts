import type { WaterSurface } from "#src/models/water/WaterSurface";

import { NO_WATER_LEVEL } from "#src/water/constants";
import { createWaterLevelQuery } from "#src/water/createWaterLevelQuery";
import { describe, expect, test } from "vitest";

const createSquare = (level: number, left: number, right: number): WaterSurface => ({
  level,
  outline: [
    { x: left, z: 0 },
    { x: right, z: 0 },
    { x: right, z: 10 },
    { x: left, z: 10 },
  ],
});

describe(createWaterLevelQuery, () => {
  const SEA_LEVEL = -1;
  const REGION_SEA_LEVEL = 0;
  const POND_LEVEL = -10;
  // A region with its sea on either side of a dry valley, and a pond on the valley's floor far under the sea
  const regionWaters = [
    createSquare(REGION_SEA_LEVEL, 0, 10),
    createSquare(POND_LEVEL, 40, 50),
    createSquare(REGION_SEA_LEVEL, 90, 100),
  ];

  test("land in a region's own waters that none of them covers is dry, however low it lies", () => {
    expect.hasAssertions();

    expect(createWaterLevelQuery(SEA_LEVEL, [regionWaters])(25, 5)).toBe(NO_WATER_LEVEL);
  });

  test("a region's own sea and ponds are each at their own level", () => {
    expect.hasAssertions();

    const getWaterLevel = createWaterLevelQuery(SEA_LEVEL, [regionWaters]);

    expect(getWaterLevel(5, 5)).toBe(REGION_SEA_LEVEL);
    expect(getWaterLevel(45, 5)).toBe(POND_LEVEL);
  });

  test("the world's sea lies everywhere outside a region with waters of its own", () => {
    expect.hasAssertions();

    expect(createWaterLevelQuery(SEA_LEVEL, [regionWaters])(-5, 5)).toBe(SEA_LEVEL);
    expect(createWaterLevelQuery(SEA_LEVEL, [])(25, 5)).toBe(SEA_LEVEL);
  });
});
