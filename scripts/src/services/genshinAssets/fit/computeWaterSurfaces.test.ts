import type { Vector } from "#src/models/shared/Vector";

import { computeWaterSurfaces } from "#src/services/genshinAssets/fit/computeWaterSurfaces";
import { describe, expect, test } from "vitest";

const sortCorners = (outline: readonly { x: number; z: number }[]) =>
  outline.toSorted((firstCorner, secondCorner) => firstCorner.x - secondCorner.x || firstCorner.z - secondCorner.z);

describe(computeWaterSurfaces, () => {
  const LEVEL = 2;
  const SIZE = 10;
  // A square of water at a height, as an export writes it, with a corner more on its near side that bends nothing
  const createSquare = (left: number, height: number): Vector[] => [
    [left, height, 0],
    [left + SIZE / 2, height, 0],
    [left + SIZE, height, 0],
    [left + SIZE, height, SIZE],
    [left, height, SIZE],
  ];
  const squareFaces: Vector[] = [
    [0, 4, 1],
    [1, 4, 3],
    [1, 3, 2],
  ];
  const offsetFaces = (offset: number): Vector[] =>
    squareFaces.map(([first, second, third]): Vector => [first + offset, second + offset, third + offset]);
  const createOutline = (left: number) => [
    { x: left, z: 0 },
    { x: left, z: SIZE },
    { x: left + SIZE, z: SIZE },
    { x: left + SIZE, z: 0 },
  ];

  test("a still surface is its level and the corners its outline bends at", () => {
    expect.hasAssertions();

    const surfaces = computeWaterSurfaces({ faces: squareFaces, vertices: createSquare(0, LEVEL) });

    expect(surfaces.map(({ level }) => level)).toStrictEqual([LEVEL]);
    expect(surfaces.map(({ outline }) => sortCorners(outline))).toStrictEqual([sortCorners(createOutline(0))]);
  });

  test("two levels with a fall between them are two surfaces, and the fall is none", () => {
    expect.hasAssertions();

    // The fall runs from the high square's far side down to the low one's near side
    const vertices = [...createSquare(0, LEVEL), ...createSquare(SIZE + 1, 0)];
    const fall: Vector[] = [
      [2, 3, 5],
      [3, 9, 5],
    ];
    const surfaces = computeWaterSurfaces({ faces: [...squareFaces, ...fall, ...offsetFaces(5)], vertices });

    expect(surfaces.map(({ level }) => level)).toStrictEqual([LEVEL, 0]);
    expect(surfaces.map(({ outline }) => sortCorners(outline))).toStrictEqual([
      sortCorners(createOutline(0)),
      sortCorners(createOutline(SIZE + 1)),
    ]);
  });
});
