import type { PlacedGeometry } from "genshin-engine";

import { computeFloorHeights } from "#src/services/genshinAssets/fit/computeFloorHeights";
import { Matrix4, PlaneGeometry } from "three";
import { describe, expect, test } from "vitest";

// A level square two metres wide, its middle over the origin at each height, looking up or, turned over, down
const createFloor = (heights: number[], isTurned = false): PlacedGeometry => ({
  geometry: new PlaneGeometry(2, 2).rotateX(isTurned ? Math.PI / 2 : -Math.PI / 2),
  matrices: heights.map((height) => new Matrix4().makeTranslation(0, height, 0)),
});

describe(computeFloorHeights, () => {
  const options = { spacing: 2, tolerance: 0.5 };

  test("keeps the lowest floor over the land, and none the land lies over", () => {
    expect.hasAssertions();

    const floors = computeFloorHeights([createFloor([3, 1, -1])], () => 0, options);

    expect(floors).toStrictEqual(new Map([[0, new Map([[0, 1]])]]));
  });

  test("keeps a mirrored part's floor, and not its underside", () => {
    expect.hasAssertions();

    const mirror = new Matrix4().makeScale(-1, 1, 1);
    const parts = [createFloor([2]), createFloor([1], true)].map(({ geometry, matrices }) => ({
      geometry,
      matrices: matrices.map((matrix) => matrix.clone().multiply(mirror)),
    }));

    expect(computeFloorHeights(parts, () => 0, options)).toStrictEqual(new Map([[0, new Map([[0, 2]])]]));
  });

  test.each([
    ["looks down", createFloor([1], true), () => 0],
    ["lies where the land has no height", createFloor([1]), () => Number.NaN],
  ])("a face that %s is no floor", (_state, part, getLandHeight) => {
    expect.hasAssertions();

    expect(computeFloorHeights([part], getLandHeight, options)).toStrictEqual(new Map());
  });
});
