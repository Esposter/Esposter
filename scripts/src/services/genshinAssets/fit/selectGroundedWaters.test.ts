import type { WaterSurface } from "genshin-engine";

import { selectGroundedWaters } from "#src/services/genshinAssets/fit/selectGroundedWaters";
import { WATER_MAX_GROUND_DISTANCE } from "#src/services/genshinAssets/shared/constants";
import { describe, expect, test } from "vitest";

const createSquare = (level: number, size: number): WaterSurface => ({
  level,
  outline: [
    { x: 0, z: 0 },
    { x: size, z: 0 },
    { x: size, z: size },
    { x: 0, z: size },
  ],
});

describe(selectGroundedWaters, () => {
  const GROUND_HEIGHT = -100;

  test("a water on the ground and the sea are kept, and one hung over open ground or lying under it is not", () => {
    expect.hasAssertions();

    const sea = createSquare(0, 10);
    const pond = createSquare(GROUND_HEIGHT + WATER_MAX_GROUND_DISTANCE, 1);
    const hung = createSquare(GROUND_HEIGHT + WATER_MAX_GROUND_DISTANCE + 1, 1);
    const buried = createSquare(GROUND_HEIGHT - WATER_MAX_GROUND_DISTANCE - 1, 1);

    expect(selectGroundedWaters([sea, pond, hung, buried], () => GROUND_HEIGHT)).toStrictEqual([sea, pond]);
  });
});
