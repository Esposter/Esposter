import type { ReliefSample } from "#src/models/genshinAssets/relief/ReliefSample";
import type { RgbColor } from "#src/models/genshinAssets/relief/RgbColor";

import { fitReliefRamp } from "#src/services/genshinAssets/relief/fitReliefRamp";
import { getReliefColor } from "#src/services/genshinAssets/relief/getReliefColor";
import { assert, describe, expect, test } from "vitest";

// A hundred places of one colour, enough for a band to be read from
const createSamples = (color: RgbColor, height: number, slope: number): ReliefSample[] =>
  Array.from({ length: 100 }, () => ({ color, height, slope }));

describe(fitReliefRamp, () => {
  const WATER: RgbColor = [0, 0, 200];
  const LAND: RgbColor = [0, 200, 0];
  const CLIFF: RgbColor = [100, 100, 100];
  const PEAK: RgbColor = [200, 200, 200];

  test("gives the water, the land and the cliffs each its own colour", () => {
    expect.hasAssertions();

    const ramp = fitReliefRamp([
      ...createSamples(WATER, -10, 0),
      ...createSamples(LAND, 50, 0),
      ...createSamples(CLIFF, 50, 2),
    ]);
    assert.exists(ramp);

    expect(getReliefColor(ramp, -10, 0)).toStrictEqual(WATER);
    expect(getReliefColor(ramp, 50, 0)).toStrictEqual(LAND);
    expect(getReliefColor(ramp, 50, 2)).toStrictEqual(CLIFF);
    // A sea bed's cliff is under the water, which is painted flat over it
    expect(getReliefColor(ramp, -10, 2)).toStrictEqual(WATER);
  });

  test("an area with little land over a wide sea gives that land its own colour", () => {
    expect.hasAssertions();

    const ramp = fitReliefRamp([...createSamples(WATER, -10, 0), ...createSamples(LAND, 50, 0).slice(0, 60)]);
    assert.exists(ramp);

    expect(getReliefColor(ramp, 50, 0)).toStrictEqual(LAND);
  });

  test("the highest land keeps its colour where the land divides unevenly into stops", () => {
    expect.hasAssertions();

    const ramp = fitReliefRamp([
      ...createSamples(LAND, 10, 0).slice(0, 24),
      ...createSamples(PEAK, 200, 0).slice(0, 11),
    ]);
    assert.exists(ramp);

    expect(getReliefColor(ramp, 200, 0)).toStrictEqual(PEAK);
  });

  test("an area with next to no samples has no colours", () => {
    expect.hasAssertions();

    expect(fitReliefRamp(createSamples(LAND, 50, 0).slice(0, 1))).toBeUndefined();
  });
});
