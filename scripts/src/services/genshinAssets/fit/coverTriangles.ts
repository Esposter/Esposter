import { walkTriangleCells } from "#src/services/genshinAssets/shared/walkTriangleCells";

// The cells of a grid that triangles in its plane cover, one byte a cell, row by row: a cell is covered where its
// Middle falls inside a triangle, on the same side of each of its edges. The grid starts at its corner and runs `width`
// Cells across and `height` up, each `cellSize` wide
export const coverTriangles = (
  triangles: readonly (readonly [readonly [number, number], readonly [number, number], readonly [number, number]])[],
  {
    cellSize,
    corner: [minX, minY],
    height,
    width,
  }: { cellSize: number; corner: readonly [number, number]; height: number; width: number },
): Uint8Array => {
  const covered = new Uint8Array(width * height);
  const toCell = ([x, y]: readonly [number, number]): [number, number] => [
    (x - minX) / cellSize,
    (y - minY) / cellSize,
  ];
  for (const [a, b, c] of triangles)
    walkTriangleCells([toCell(a), toCell(b), toCell(c)], { height, width }, (cell) => {
      covered[cell] = 1;
    });
  return covered;
};
