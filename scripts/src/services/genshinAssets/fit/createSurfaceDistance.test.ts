import type { Vector } from "#src/models/shared/Vector";

import { createSurfaceDistance } from "#src/services/genshinAssets/fit/createSurfaceDistance";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

describe(createSurfaceDistance, () => {
  test("reads a point's own distance and names the triangle nearest it by its index among those given", () => {
    expect.hasAssertions();

    // A row of level triangles a metre apart, in an order no tree would keep
    const places = [7, 2, 9, 0, 5, 3, 8, 1, 6, 4, 11, 10];
    const vertices = places.flatMap((x): Vector[] => [
      [x, 0, 0],
      [x, 0, 0.5],
      [x + 0.5, 0, 0],
    ]);
    const faces = places.map((_x, face): Vector => [face * 3, face * 3 + 1, face * 3 + 2]);
    const getDistance = createSurfaceDistance({ faces, vertices });
    const nearest = places.map((x) => getDistance([x + 0.1, 2, 0.1]));

    expect(nearest.map(({ face }) => takeOne(places, face))).toStrictEqual(places);
    expect(nearest.map(({ distance }) => distance)).toStrictEqual(places.map(() => 2));
  });
});
