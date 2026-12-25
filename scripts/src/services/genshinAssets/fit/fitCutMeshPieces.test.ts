import type { Vector } from "#src/models/shared/Vector";

import { fitCutMeshPieces } from "#src/services/genshinAssets/fit/fitCutMeshPieces";
import { toStackMesh } from "#src/services/genshinAssets/fit/toStackMesh";
import { describe, expect, test } from "vitest";

// The surface of a flat shape in cells of the given side, each a character of its rows, the first row the highest.
// A wall stands wherever a filled cell meets an empty one, and a front and a back
const toCellMesh = (rows: readonly string[], cellMetres: number): { faces: Vector[]; vertices: Vector[] } => {
  const faces: Vector[] = [];
  const vertices: Vector[] = [];
  const checkIsFilled = (column: number, row: number): boolean => rows[row]?.[column] === "#";
  const pushWall = (corners: readonly Vector[]): void => {
    const offset = vertices.length;
    for (const [x, y, z] of corners) vertices.push([x * cellMetres, y * cellMetres, z * cellMetres]);
    faces.push([offset, offset + 1, offset + 2], [offset, offset + 2, offset + 3]);
  };
  for (const [row, cells] of rows.entries())
    for (let column = 0; column < cells.length; column++) {
      if (!checkIsFilled(column, row)) continue;
      const [left, right, top, bottom] = [column, column + 1, -row, -row - 1];
      for (const depth of [0, 1])
        pushWall([
          [left, bottom, depth],
          [right, bottom, depth],
          [right, top, depth],
          [left, top, depth],
        ]);
      for (const { ends, isWall } of [
        {
          ends: [
            [left, bottom],
            [left, top],
          ],
          isWall: !checkIsFilled(column - 1, row),
        },
        {
          ends: [
            [right, bottom],
            [right, top],
          ],
          isWall: !checkIsFilled(column + 1, row),
        },
        {
          ends: [
            [left, top],
            [right, top],
          ],
          isWall: !checkIsFilled(column, row - 1),
        },
        {
          ends: [
            [left, bottom],
            [right, bottom],
          ],
          isWall: !checkIsFilled(column, row + 1),
        },
      ]) {
        const [[startX = 0, startY = 0] = [], [endX = 0, endY = 0] = []] = ends;
        if (isWall)
          pushWall([
            [startX, startY, 0],
            [endX, endY, 0],
            [endX, endY, 1],
            [startX, startY, 1],
          ]);
      }
    }
  return { faces, vertices };
};
const readFaceColour = (): Vector => [1, 1, 1];

describe(fitCutMeshPieces, () => {
  const cellMetres = 0.02;

  test("a guard's wings stand apart from its middle", () => {
    expect.hasAssertions();

    const { faces, vertices } = toCellMesh(
      [
        "    #    ",
        "#   #   #",
        "#   #   #",
        "#########",
        "    #    ",
        "    #    ",
        "    #    ",
        "    #    ",
        "    #    ",
        "    #    ",
        "    #    ",
      ],
      cellMetres,
    );
    const stacks = fitCutMeshPieces(vertices, faces, readFaceColour);

    // The two wings, the middle between them, and the blade with the bar it runs into
    expect(stacks).toHaveLength(4);
  });

  test("a blade is one stack along its length", () => {
    expect.hasAssertions();

    const { faces, vertices } = toCellMesh(["##########"], cellMetres);
    const stacks = fitCutMeshPieces(vertices, faces, readFaceColour);

    expect(stacks.map(({ sections }) => sections.reduce((sum, { height }) => sum + height, 0))).toStrictEqual([
      expect.closeTo(cellMetres * 10),
    ]);
  });

  test("an open sheet keeps its width", () => {
    expect.hasAssertions();

    const stacks = fitCutMeshPieces(
      [
        [0, 0, 0],
        [cellMetres, 0, 0],
        [cellMetres, 1, 0],
        [0, 1, 0],
      ],
      [
        [0, 1, 2],
        [0, 2, 3],
      ],
      readFaceColour,
    );

    const widths = toStackMesh(stacks).vertices.map(([x]) => x);

    expect(Math.max(...widths) - Math.min(...widths)).toBeCloseTo(cellMetres);
  });
});
