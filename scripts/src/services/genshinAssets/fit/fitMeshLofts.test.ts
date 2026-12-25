import type { Vector } from "#src/models/shared/Vector";

import { createSurfaceDistance } from "#src/services/genshinAssets/fit/createSurfaceDistance";
import { fitMeshLofts } from "#src/services/genshinAssets/fit/fitMeshLofts";
import { toLoftMesh } from "#src/services/genshinAssets/fit/toLoftMesh";
import { takeOne } from "@esposter/shared";
import { BoxGeometry, ExtrudeGeometry, PlaneGeometry, Shape } from "three";
import { describe, expect, test } from "vitest";

describe(fitMeshLofts, () => {
  const readWhite = (): Vector => [1, 1, 1];
  // A geometry's corners and triangles, its index followed where it has one
  const toMesh = (geometry: BoxGeometry | ExtrudeGeometry | PlaneGeometry): { faces: Vector[]; vertices: Vector[] } => {
    const { array } = geometry.toNonIndexed().getAttribute("position");
    const vertices = Array.from({ length: array.length / 3 }, (_vertex, index): Vector => [
      takeOne(array, index * 3),
      takeOne(array, index * 3 + 1),
      takeOne(array, index * 3 + 2),
    ]);
    return {
      faces: Array.from({ length: vertices.length / 3 }, (_face, face): Vector => [
        face * 3,
        face * 3 + 1,
        face * 3 + 2,
      ]),
      vertices,
    };
  };

  test("reads a box as one loft of two rings, drawn whole in its colour", () => {
    expect.hasAssertions();

    const { faces, vertices } = toMesh(new BoxGeometry(4, 10, 6));
    const lofts = fitMeshLofts(vertices, faces, () => [1, 0, 0]);

    expect(
      lofts.map(({ color, faces: drawnFaces, rings }) => ({ color, drawnFaces, ringCount: rings.length })),
    ).toStrictEqual([{ color: 0xff0000, drawnFaces: undefined, ringCount: 2 }]);
  });

  test("draws a sheet's one side alone, facing as the sheet does", () => {
    expect.hasAssertions();

    const { faces, vertices } = toMesh(new PlaneGeometry(8, 4));
    const { faces: loftFaces } = toLoftMesh(fitMeshLofts(vertices, faces, readWhite));

    expect(loftFaces).toHaveLength(2);
  });

  test("leaves the opening of an arch open", () => {
    expect.hasAssertions();

    const shape = new Shape().moveTo(-10, 0).lineTo(-10, 16).lineTo(10, 16).lineTo(10, 0).lineTo(4, 0);
    shape.lineTo(4, 8).absarc(0, 8, 4, 0, Math.PI, false).lineTo(-4, 0).closePath();
    const { faces, vertices } = toMesh(new ExtrudeGeometry(shape, { bevelEnabled: false, depth: 2 }));
    const getDistance = createSurfaceDistance(toLoftMesh(fitMeshLofts(vertices, faces, readWhite)));

    // The middle of the doorway, three metres up, stands clear of every drawn face by most of its half width
    expect(getDistance([0, 3, 1]).distance).toBeGreaterThan(3);
    // And the wall over it is drawn
    expect(getDistance([0, 14, 2]).distance).toBeLessThan(0.5);
  });
});
