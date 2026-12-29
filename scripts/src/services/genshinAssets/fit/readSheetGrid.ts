import type { MeshPaint } from "#src/models/genshinAssets/fit/MeshPaint";
import type { SheetGrid } from "#src/models/genshinAssets/fit/SheetGrid";
import type { SurfacePaint } from "#src/models/genshinAssets/fit/SurfacePaint";

import { takeOne } from "@esposter/shared";
import { Box3, Triangle, Vector3 } from "three";

// How far past a triangle's side a corner of the grid still lies on it, as a share of the triangle or of a cell
const SIDE_TOLERANCE = 1e-6;
// A flat sheet read at the corners of a grid over it, whose cells are the size given or a little less, so they fill it
export const readSheetGrid = (
  { faces, readFacePaint, vertices }: Pick<MeshPaint, "faces" | "readFacePaint" | "vertices">,
  cellSize: number,
): SheetGrid => {
  const corners = vertices.map((vertex) => new Vector3(...vertex));
  const { max, min } = new Box3().setFromPoints(corners);
  const columnCount = Math.max(1, Math.ceil((max.x - min.x) / cellSize));
  const rowCount = Math.max(1, Math.ceil((max.z - min.z) / cellSize));
  const [width, depth] = [(max.x - min.x) / columnCount, (max.z - min.z) / rowCount];
  const paints: (SurfacePaint | undefined)[] = Array.from({ length: (columnCount + 1) * (rowCount + 1) });
  const [point, weights] = [new Vector3(), new Vector3()];
  const triangle = new Triangle();
  for (const [face, [first, second, third]] of faces.entries()) {
    triangle.set(takeOne(corners, first), takeOne(corners, second), takeOne(corners, third));
    const bounds = new Box3().setFromPoints([triangle.a, triangle.b, triangle.c]);
    const [firstColumn, lastColumn] = [
      Math.ceil((bounds.min.x - min.x) / width - SIDE_TOLERANCE),
      Math.floor((bounds.max.x - min.x) / width + SIDE_TOLERANCE),
    ];
    const [firstRow, lastRow] = [
      Math.ceil((bounds.min.z - min.z) / depth - SIDE_TOLERANCE),
      Math.floor((bounds.max.z - min.z) / depth + SIDE_TOLERANCE),
    ];
    for (let row = firstRow; row <= lastRow; row++)
      for (let column = firstColumn; column <= lastColumn; column++) {
        point.set(min.x + column * width, triangle.a.y, min.z + row * depth);
        // A triangle seen edge on holds no corner
        if (!triangle.getBarycoord(point, weights)) continue;
        if (Math.min(weights.x, weights.y, weights.z) < -SIDE_TOLERANCE) continue;
        paints[row * (columnCount + 1) + column] = readFacePaint(face, weights.toArray(), 1);
      }
  }

  return { cell: [width, depth], columnCount, origin: min.toArray(), paints, rowCount };
};
