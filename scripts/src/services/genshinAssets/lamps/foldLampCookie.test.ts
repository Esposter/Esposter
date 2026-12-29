import type { Vector } from "#src/models/shared/Vector";
import type { LampCone } from "genshin-engine";

import { foldLampCookie } from "#src/services/genshinAssets/lamps/foldLampCookie";
import { describe, expect, test } from "vitest";

describe(foldLampCookie, () => {
  const cone: LampCone = { direction: [0, -1, 0], innerCosine: 1, outerCosine: 0.5 };

  test("a cone thrown through a plain colour keeps its shape and takes the colour", () => {
    expect.hasAssertions();

    const { cone: foldedCone, tint } = foldLampCookie(cone, [[1, 0.5, 0.25]]);

    expect(foldedCone).toStrictEqual(cone);
    expect(tint.map((value) => Number(value.toFixed(3)))).toStrictEqual([1, 0.5, 0.25]);
  });

  test("a picture dark past half way narrows its cone", () => {
    expect.hasAssertions();

    const cookie: Vector[] = [
      [1, 1, 1],
      [0, 0, 0],
    ];

    expect(foldLampCookie(cone, cookie).cone.outerCosine).toBeGreaterThan(0.7);
  });
});
