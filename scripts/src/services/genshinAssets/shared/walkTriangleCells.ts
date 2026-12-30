import { computeCornerCross } from "#src/services/genshinAssets/shared/computeCornerCross";

// Visits each cell of a grid, numbered row by row, whose middle a triangle covers, with the share of each of the
// Triangle's corners there. The corners are in cells, whichever way round they run
export const walkTriangleCells = (
  corners: readonly [a: readonly [number, number], b: readonly [number, number], c: readonly [number, number]],
  { height, width }: { height: number; width: number },
  visit: (cell: number, aWeight: number, bWeight: number, cWeight: number) => void,
): void => {
  const cross = computeCornerCross(...corners);
  if (cross === 0) return;
  const [[ax, ay], [bx, by], [cx, cy]] = corners;
  const firstColumn = Math.max(Math.floor(Math.min(ax, bx, cx)), 0);
  const lastColumn = Math.min(Math.floor(Math.max(ax, bx, cx)), width - 1);
  const firstRow = Math.max(Math.floor(Math.min(ay, by, cy)), 0);
  const lastRow = Math.min(Math.floor(Math.max(ay, by, cy)), height - 1);
  for (let row = firstRow; row <= lastRow; row++)
    for (let column = firstColumn; column <= lastColumn; column++) {
      const x = column + 0.5;
      const y = row + 0.5;
      // Each corner's share is the cross product of the edges from the middle to the other two, over the triangle's own
      const aWeight = ((bx - x) * (cy - y) - (by - y) * (cx - x)) / cross;
      const bWeight = ((cx - x) * (ay - y) - (cy - y) * (ax - x)) / cross;
      const cWeight = 1 - aWeight - bWeight;
      if (aWeight < 0 || bWeight < 0 || cWeight < 0) continue;
      visit(row * width + column, aWeight, bWeight, cWeight);
    }
};
