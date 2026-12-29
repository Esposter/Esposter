import type { Loft } from "#src/models/kits/architecture/Loft";

import { computeLoftSurface } from "#src/kits/architecture/computeLoftSurface";
import { Vector3 } from "three";
import { describe, expect, test } from "vitest";

// The faces' normals, one a face, each to whole numbers with no negative zero
const getFaceNormals = (loft: Loft): number[][] => {
  const { normals } = computeLoftSurface([loft]);
  return Array.from({ length: normals.length / 12 }, (_face, face) =>
    Array.from(normals.slice(face * 12, face * 12 + 3), (value) => Math.round(value) || 0),
  );
};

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

  test("draws the faces that look up in the loft's own colour for them, and gives off its glow from every face", () => {
    expect.hasAssertions();

    // The box's first side, its foot and its head
    const { colors, glows } = computeLoftSurface([
      { ...box, color: 0, faces: [0, 4, 5], glow: [1, 2, 3], upColor: 0xffffff },
    ]);

    expect([0, 4, 8].map((vertex) => colors[vertex * 3])).toStrictEqual([0, 0, 1]);
    expect([0, 4, 8].map((vertex) => [...(glows?.slice(vertex * 3, vertex * 3 + 3) ?? [])])).toStrictEqual([
      [1, 2, 3],
      [1, 2, 3],
      [1, 2, 3],
    ]);
  });

  test("holds a crystal's shine at each of its corners, and none where no loft shines", () => {
    expect.hasAssertions();

    const shine: Loft["shine"] = { color: [1, 2, 3], rimColor: [4, 5, 6], rimPower: 7 };
    const { shineRims, shines } = computeLoftSurface([box, { ...box, shine }]);
    const vertex = 24;

    expect([...(shines?.slice(0, 3) ?? [])]).toStrictEqual([0, 0, 0]);
    expect([...(shines?.slice(vertex * 3, vertex * 3 + 3) ?? [])]).toStrictEqual(shine.color);
    expect([...(shineRims?.slice(vertex * 4, vertex * 4 + 4) ?? [])]).toStrictEqual([
      ...shine.rimColor,
      shine.rimPower,
    ]);
    expect(computeLoftSurface([box])).not.toHaveProperty("shines");
  });

  test("passes from a loft's paint at its foot to its head's paint at its head", () => {
    expect.hasAssertions();

    // The box's foot and its head, then a side, which runs from the one to the other
    const { colors, glows } = computeLoftSurface([
      { ...box, color: 0, faces: [0, 4, 5], glow: [0, 0, 0], headPaint: { color: 0xffffff, glow: [2, 4, 6] } },
    ]);

    expect([0, 1, 2, 3].map((vertex) => colors[vertex * 3])).toStrictEqual([0, 0, 1, 1]);
    expect([4, 8].map((vertex) => colors[vertex * 3])).toStrictEqual([0, 1]);
    expect([4, 8].map((vertex) => [...(glows?.slice(vertex * 3, vertex * 3 + 3) ?? [])])).toStrictEqual([
      [0, 0, 0],
      [2, 4, 6],
    ]);
  });
});
