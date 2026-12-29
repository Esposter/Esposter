import type { RegionGround } from "#src/models/world/RegionGround";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { createWindriseTerrainOptions } from "#src/services/windrise/createWindriseTerrainOptions";
import { readWindriseData } from "#src/services/windrise/readWindriseData";
import { createOutline } from "#src/services/world/createOutline.test";
import { createWorldHeight } from "#src/services/world/createWorldHeight";
import { createGroundCutsGrid, createTerrainShapeHeight, TerrainFeatureKind } from "genshin-engine";
import { assert, describe, expect, test } from "vitest";

const { baseGrounds } = await readWindriseData(GAME_DATA_LOCAL_BASE_URL);

describe(createWorldHeight, () => {
  // Four made-up quarters of a disc split at the origin, each with its own base, a hill or two and a feature, one cliff
  // Crossing the seam at x = 0. Their heights must read the same from either side of each seam
  const quarters: [RegionGround, ...RegionGround[]] = [
    {
      base: 12,
      features: [
        {
          endX: 60,
          endZ: 200,
          falloff: 6,
          height: 8,
          kind: TerrainFeatureKind.Cliff,
          startX: -60,
          startZ: 200,
          width: 40,
        },
      ],
      hills: [{ height: 30, width: 200, x: 350, z: 350 }],
      residual: { amplitude: 3, octaves: 2, scale: 32, seed: 1 },
    },
    { base: 9, features: [], hills: [{ height: -15, width: 120, x: -400, z: 300 }] },
    {
      base: 11,
      features: [{ falloff: 6, height: 5, kind: TerrainFeatureKind.Plateau, radius: 60, x: -100, z: -100 }],
      hills: [{ height: 22, width: 200, x: -300, z: -350 }],
    },
    { base: 14, features: [], hills: [{ height: 10, width: 70, x: 420, z: -300 }] },
  ];

  test("raises a region no fit has drawn at its plateau, over the base, within the heights every tile is bounded by", () => {
    expect.hasAssertions();

    const height = 150;
    const plateau = { falloff: 300, height, kind: TerrainFeatureKind.Plateau, radius: 300, x: 5000, z: 5000 } as const;
    const plateauGrounds = [{ ground: { base: 0, features: [plateau], hills: [] } }];
    const { x, z } = plateau;
    const groundHeight = createWorldHeight(baseGrounds, plateauGrounds)(x, z);
    const { maxHeight, minHeight } = createWindriseTerrainOptions(baseGrounds, plateauGrounds);

    expect(groundHeight - createWorldHeight(baseGrounds, [])(x, z)).toBeCloseTo(height);
    expect(groundHeight).toBeGreaterThanOrEqual(minHeight);
    expect(groundHeight).toBeLessThanOrEqual(maxHeight);
  });

  test("lowers a region's ground beneath its floors once, however many pieces share its cuts", () => {
    expect.hasAssertions();

    const cuts = createGroundCutsGrid({ runs: [{ column: 0, depths: [1], row: 0 }], spacing: 1 });
    const [firstGround, secondGround] = [0, 1].map(() => ({ cuts, ground: { base: 0, features: [], hills: [] } }));
    assert.exists(firstGround);
    assert.exists(secondGround);
    const getHeight = createWorldHeight(baseGrounds, [firstGround, secondGround]);

    expect(createWorldHeight(baseGrounds, [])(0, 0) - getHeight(0, 0)).toBeCloseTo(1);
  });

  test("a point inside one piece's outline reads that piece's surface alone, not the sum of the pieces laid over each other", () => {
    expect.hasAssertions();

    const getGroundHeight = createWorldHeight(
      [{ base: 24, features: [], hills: [] }],
      [
        {
          domain: { outline: createOutline({ maxX: 200, maxZ: 200, minX: 0, minZ: 0 }) },
          ground: { base: 50, features: [], hills: [] },
        },
        {
          domain: { outline: createOutline({ maxX: 350, maxZ: 200, minX: 150, minZ: 0 }) },
          ground: { base: 250, features: [], hills: [] },
        },
      ],
    );

    expect(getGroundHeight(100, 100)).toBeCloseTo(50);
    expect(getGroundHeight(250, 100)).toBeCloseTo(250);
  });

  test("draws Windrise's own features as its fitted ground does", () => {
    expect.hasAssertions();

    const getGroundHeight = createWorldHeight(baseGrounds, []);
    const getWindriseHeight = createTerrainShapeHeight(...baseGrounds);
    const cliffs = baseGrounds.flatMap(({ features }) =>
      features.filter((feature) => feature.kind === TerrainFeatureKind.Cliff),
    );

    expect(cliffs).not.toHaveLength(0);

    for (const { endX, endZ, startX, startZ } of cliffs) {
      const x = (startX + endX) / 2;
      const z = (startZ + endZ) / 2;

      expect(getGroundHeight(x, z)).toBe(getWindriseHeight(x, z));
    }
  });

  test("reads heights across a quarter seam without a step", () => {
    expect.hasAssertions();

    const getGroundHeight = createWorldHeight(quarters, []);
    // A millimetre either side of each seam: the ground's slope moves a height by a few millimetres over that, so a
    // Step across the seam would show at the second decimal place
    const step = 0.001;

    for (const z of [-600, -200, 200, 600]) expect(getGroundHeight(-step, z)).toBeCloseTo(getGroundHeight(step, z), 2);
    for (const x of [-600, -200, 200, 600]) expect(getGroundHeight(x, -step)).toBeCloseTo(getGroundHeight(x, step), 2);
  });
});
