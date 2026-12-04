import type { Vector } from "#src/models/shared/Vector";

import { fitMeshPieces } from "#src/services/genshinAssets/fit/fitMeshPieces";
import { STATUE_BLADE_ANGLE_COUNT } from "#src/services/genshinAssets/shared/constants";
import { describe, expect, test, vi } from "vitest";

// A tenth of the points the fit reads a piece as: a thin blade is as plain to the fit on two thousand as on twenty thousand,
// And the fit's clustering and stacks cost what the points do
vi.mock(import("#src/services/genshinAssets/shared/constants"), async (importOriginal) => ({
  ...(await importOriginal()),
  STATUE_FIT_SAMPLE_COUNT: 2000,
}));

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
    const [piece, ...others] = fitMeshPieces(vertices, faces, readFaceColour);

    expect(others).toHaveLength(0);
    expect(piece?.stacks).toHaveLength(4);
    expect(
      piece?.stacks.flatMap(({ sections }) => sections).every(({ radii }) => radii.length === STATUE_BLADE_ANGLE_COUNT),
    ).toBe(true);
  });
});
