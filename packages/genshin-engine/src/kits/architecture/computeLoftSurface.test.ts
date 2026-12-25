import type { Loft } from "#src/models/kits/architecture/Loft";

import { computeLoftSurface } from "#src/kits/architecture/computeLoftSurface";
import { Vector3 } from "three";
import { describe, expect, test } from "vitest";

describe(computeLoftSurface, () => {
  const box: Loft = {
    color: 0xffffff,
    outline: [
      [0, 1],
      [1, 1],
      [1, 0],
      [0, 0],
    ],
    rings: [
      [0, -1, -1, 1, 1],
      [2, -1, -1, 1, 1],
    ],
    rotation: [0, 0, 0, 1],
  };
  // The faces' normals, one a face, each to whole numbers with no negative zero
  const getFaceNormals = (loft: Loft): number[][] => {
    const { normals } = computeLoftSurface([loft]);
    return Array.from({ length: normals.length / 12 }, (_face, face) =>
      Array.from(normals.slice(face * 12, face * 12 + 3), (value) => Math.round(value) || 0),
    );
  };

  test("faces every side and cap of a box outward", () => {
    expect.hasAssertions();

    expect(getFaceNormals(box)).toStrictEqual([
      [0, 0, 1],
      [1, 0, 0],
      [0, 0, -1],
      [-1, 0, 0],
      [0, -1, 0],
      [0, 1, 0],
    ]);
  });

  test("draws only the faces a loft names, each triangle under its face's number", () => {
    expect.hasAssertions();

    const { faceIndices, normals } = computeLoftSurface([{ ...box, faces: [0, 5] }]);

    expect([...faceIndices]).toStrictEqual([0, 0, 5, 5]);
    expect(normals).toHaveLength(2 * 4 * 3);
  });

  test("closes a spire's sides to a point with a normal of unit length", () => {
    expect.hasAssertions();

    const { normals } = computeLoftSurface([
      {
        ...box,
        faces: [0],
        rings: [
          [0, -1, -1, 1, 1],
          [2, 0, 0, 0, 0],
        ],
      },
    ]);

    expect(new Vector3().fromArray(normals).length()).toBeCloseTo(1, 6);
  });

  test("turns a loft's axis by its rotation", () => {
    expect.hasAssertions();

    const quarterTurn = Math.SQRT1_2;

    expect(getFaceNormals({ ...box, faces: [5], rotation: [0, 0, -quarterTurn, quarterTurn] })).toStrictEqual([
      [1, 0, 0],
    ]);
  });
});
