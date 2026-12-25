import type { WaterSurface } from "#src/models/water/WaterSurface";

import { createWaterSurfacesGeometry } from "#src/water/createWaterSurfacesGeometry";
import { Mesh, Raycaster, Vector3 } from "three";
import { describe, expect, test } from "vitest";

describe(createWaterSurfacesGeometry, () => {
  const LEVEL = 2;
  // An L-shaped pond, whose bent side a fan of triangles from one corner would spill over, run either way round
  const outline: WaterSurface["outline"] = [
    { x: 0, z: 0 },
    { x: 2, z: 0 },
    { x: 2, z: 1 },
    { x: 1, z: 1 },
    { x: 1, z: 2 },
    { x: 0, z: 2 },
  ];

  test.each([
    ["clockwise", outline],
    ["counterclockwise", outline.toReversed()],
  ])("an outline running %s is filled at its level, facing up, and not past its shore", (_direction, corners) => {
    expect.hasAssertions();

    const water = new Mesh(createWaterSurfacesGeometry([{ level: LEVEL, outline: corners }]));
    const castDown = (x: number, z: number) =>
      new Raycaster(new Vector3(x, 10, z), new Vector3(0, -1, 0)).intersectObject(water).map(({ point }) => point.y);

    expect(castDown(0.4, 1.7)).toStrictEqual([LEVEL]);
    expect(castDown(1.7, 0.4)).toStrictEqual([LEVEL]);
    expect(castDown(1.5, 1.5)).toStrictEqual([]);
  });
});
