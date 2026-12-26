import type { Vector } from "#src/models/shared/Vector";

import { fitMeshPieces } from "#src/services/genshinAssets/fit/fitMeshPieces";
import { STATUE_BLADE_ANGLE_COUNT } from "#src/services/genshinAssets/shared/constants";
import { describe, expect, test } from "vitest";

// A box of the given size about the origin: its eight corners and twelve triangles
const toBox = (width: number, length: number, thickness: number): { faces: Vector[]; vertices: Vector[] } => ({
  faces: [
    [0, 1, 2],
    [0, 2, 3],
    [4, 6, 5],
    [4, 7, 6],
    [0, 4, 5],
    [0, 5, 1],
    [1, 5, 6],
    [1, 6, 2],
    [2, 6, 7],
    [2, 7, 3],
    [3, 7, 4],
    [3, 4, 0],
  ],
  vertices: [
    [-width / 2, 0, -thickness / 2],
    [width / 2, 0, -thickness / 2],
    [width / 2, length, -thickness / 2],
    [-width / 2, length, -thickness / 2],
    [-width / 2, 0, thickness / 2],
    [width / 2, 0, thickness / 2],
    [width / 2, length, thickness / 2],
    [-width / 2, length, thickness / 2],
  ],
});

const readFaceColour = (): Vector => [1, 1, 1];

describe(fitMeshPieces, () => {
  test("a thin blade is fitted as blades, not one stack", () => {
    expect.hasAssertions();

    const { faces, vertices } = toBox(0.04, 1, 0.004);
    const stacks = fitMeshPieces(vertices, faces, readFaceColour);

    expect(stacks).toHaveLength(4);
    expect(
      stacks.flatMap(({ sections }) => sections).every(({ radii }) => radii.length === STATUE_BLADE_ANGLE_COUNT),
    ).toBe(true);
  });

  test("a piece of no area is fitted, not thrown on", () => {
    expect.hasAssertions();

    // A box, and a degenerate triangle on three collinear corners that shares no corner with it
    const { faces, vertices } = toBox(0.04, 1, 0.004);
    const degenerate: Vector[] = [
      [1, 0, 0],
      [2, 0, 0],
      [3, 0, 0],
    ];
    const boxStacks = fitMeshPieces(vertices, faces, readFaceColour);
    const stacks = fitMeshPieces([...vertices, ...degenerate], [...faces, [8, 9, 10]], readFaceColour);

    expect(stacks.length).toBeGreaterThan(boxStacks.length);
    expect(
      stacks
        .flatMap(({ position, rotation, sections }) => [
          ...position,
          ...rotation,
          ...sections.flatMap(({ radii }) => radii),
        ])
        .every((value) => Number.isFinite(value)),
    ).toBe(true);
  });
});
