import type { TundraGrassGround } from "#src/models/snezhnaya/TundraGrassGround";

import { computeTundraGrassPlants } from "#src/services/snezhnaya/computeTundraGrassPlants";
import { GroundLayer } from "genshin-engine";
import { describe, expect, test } from "vitest";

describe(computeTundraGrassPlants, () => {
  const createGround = (snow: number, grass: number): TundraGrassGround => ({
    getHeight: () => 12,
    getWeights: () => ({
      [GroundLayer.Earth]: 0,
      [GroundLayer.Grass]: grass,
      [GroundLayer.Path]: 0,
      [GroundLayer.Rock]: 0,
      [GroundLayer.Sand]: 0,
      [GroundLayer.Snow]: snow,
    }),
    waterLevel: 0,
  });

  test("Tundra grass shows through the snow in Volkodlak Tundra", () => {
    expect.hasAssertions();

    expect(computeTundraGrassPlants(1, 64, createGround(0.8, 0.2)).length).toBeGreaterThan(0);
    expect(computeTundraGrassPlants(1, 64, createGround(1, 0)).length).toBe(0);
  });
});
