import type { GroundPieceFit } from "#src/models/genshinAssets/fit/GroundPieceFit";
import type { RegionGround } from "genshin-world";

import { checkComposedGroundPieces } from "#src/services/genshinAssets/fit/checkComposedGroundPieces";
import { RESIDUAL_OCTAVES, RESIDUAL_SEED } from "#src/services/genshinAssets/fit/constants";
import { limitGroundResiduals } from "#src/services/genshinAssets/fit/limitGroundResiduals";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

describe(limitGroundResiduals, () => {
  const amplitude = 10;
  const key = "ground/fontaine/a";
  const base: [RegionGround] = [{ base: 0, features: [], hills: [] }];
  const region = {
    areas: [
      {
        id: "a",
        outline: [
          { x: 0, z: 0 },
          { x: 200, z: 0 },
          { x: 200, z: 200 },
          { x: 0, z: 200 },
        ],
      },
    ],
    id: "fontaine",
  };
  // A flat piece under a residual, over tiles standing the given height above it
  const createFit = (height: number): GroundPieceFit => {
    const samples = Array.from({ length: 100 }, (_value, index) => ({
      height,
      x: 50 + (index % 10) * 10,
      z: 50 + Math.floor(index / 10) * 10,
    }));
    const residual = { amplitude, octaves: RESIDUAL_OCTAVES, scale: 8, seed: RESIDUAL_SEED };
    return {
      build: { notes: [], objects: {} },
      isHeld: true,
      key,
      measure: { gate: 1, ground: { base: 0, features: [], hills: [], residual }, samples },
      sampleCount: samples.length,
    };
  };

  test("holds a residual that carries its piece past its gate down to where the composed piece holds", () => {
    expect.hasAssertions();

    const fit = createFit(0);
    const limited = limitGroundResiduals(base, region, [fit]);
    const { build, measure } = takeOne(limited);

    expect(takeOne(checkComposedGroundPieces(base, region, [fit])).isHeld).toBe(false);
    expect(takeOne(checkComposedGroundPieces(base, region, limited)).bar).toBe(1);
    // The record published is the ground the bar was read on
    expect(build.objects).toStrictEqual({ [key]: measure?.ground });
  });

  test("leaves out a piece whose hills miss its gate composed, whatever its residual draws", () => {
    expect.hasAssertions();

    expect(limitGroundResiduals(base, region, [createFit(amplitude)])).toStrictEqual([]);
  });
});
