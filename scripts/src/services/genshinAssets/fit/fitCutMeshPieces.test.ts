import type { Vector } from "#src/models/shared/Vector";

import { fitCutMeshPieces } from "#src/services/genshinAssets/fit/fitCutMeshPieces";
import { toStackMesh } from "#src/services/genshinAssets/fit/toStackMesh";
import { describe, expect, test } from "vitest";

const CELL_METRES = 0.02;
// The surface of a flat shape drawn in cells, each a character of its rows, the first row the highest: a wall wherever
// A filled cell meets an empty one, and a front and a back
const toCellMesh = (rows: readonly string[]): { faces: Vector[]; vertices: Vector[] } => {
  const faces: Vector[] = [];
  const vertices: Vector[] = [];
  const checkIsFilled = (column: number, row: number): boolean => rows[row]?.[column] === "#";
  const pushWall = (corners: readonly Vector[]): void => {
    const offset = vertices.length;
    for (const [x, y, z] of corners) vertices.push([x * CELL_METRES, y * CELL_METRES, z * CELL_METRES]);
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
  test("a guard's wings stand apart from its middle", () => {
    expect.hasAssertions();

    const { faces, vertices } = toCellMesh([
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
    ]);
    const stacks = fitCutMeshPieces(vertices, faces, readFaceColour);

    // The two wings, the middle between them, and the blade with the bar it runs into
    expect(stacks).toHaveLength(4);
  });

  test("a blade is one stack along its length", () => {
    expect.hasAssertions();

    const { faces, vertices } = toCellMesh(["##########"]);
    const stacks = fitCutMeshPieces(vertices, faces, readFaceColour);

    expect(stacks.map(({ sections }) => sections.reduce((sum, { height }) => sum + height, 0))).toStrictEqual([
      expect.closeTo(CELL_METRES * 10),
    ]);
  });

  test("an open sheet keeps its width", () => {
    expect.hasAssertions();

    const stacks = fitCutMeshPieces(
      [
        [0, 0, 0],
        [CELL_METRES, 0, 0],
        [CELL_METRES, 1, 0],
        [0, 1, 0],
      ],
      [
        [0, 1, 2],
        [0, 2, 3],
      ],
      readFaceColour,
    );

    const widths = toStackMesh(stacks).vertices.map(([x]) => x);

    expect(Math.max(...widths) - Math.min(...widths)).toBeCloseTo(CELL_METRES);
  });

  test("a piece of no area draws nothing", () => {
    expect.hasAssertions();

    const stacks = fitCutMeshPieces(
      [
        [1, 0, 0],
        [2, 0, 0],
        [3, 0, 0],
      ],
      [[0, 1, 2]],
      readFaceColour,
    );

    expect(stacks).toStrictEqual([]);
  });
});
