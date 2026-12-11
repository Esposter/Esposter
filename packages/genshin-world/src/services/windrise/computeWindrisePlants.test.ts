import type { WindrisePlantsGround } from "#src/models/windrise/WindrisePlantsGround";

import { computeWindrisePlants } from "#src/services/windrise/computeWindrisePlants";
import { GroundLayer } from "genshin-engine";
import { describe, expect, test } from "vitest";

const createGround = (): WindrisePlantsGround => ({
  getHeight: (x, z) => x * 0.1 + z * 0.05,
  getWeights: () => ({
    [GroundLayer.Earth]: 0,
    [GroundLayer.Grass]: 1,
    [GroundLayer.Path]: 0,
    [GroundLayer.Rock]: 0,
    [GroundLayer.Sand]: 0,
    [GroundLayer.Snow]: 0,
  }),
  waterLevel: -1,
});

describe(computeWindrisePlants, () => {
  // The key of the tile at column 3 and row -2: the terrain grid's index offset is 2 ** 19 and its span 2 ** 20
  const TILE_KEY = 2 ** 19 + 3 + (2 ** 19 - 2) * 2 ** 20;

  test("a tile's flowers keep the pinned count, matrix and colour", () => {
    expect.hasAssertions();

    const { plantColors, plantMatrices } = computeWindrisePlants(TILE_KEY, 10, createGround());

    expect(plantMatrices).toHaveLength(8 * 16);
    expect(plantColors).toHaveLength(8 * 3);
    expect([...plantMatrices.subarray(0, 16)]).toStrictEqual([
      0.15619294345378876, 0, 0.12109076976776123, 0, 0, 0.1976340264081955, 0, 0, -0.12109076976776123, 0,
      0.15619294345378876, 0, 7.450507640838623, 3.080991268157959, 6.718811511993408, 1,
    ]);
    expect([...plantColors.subarray(0, 3)]).toStrictEqual([
      0.4793201684951782, 0.38132601976394653, 0.8069522380828857,
    ]);
  });
});
