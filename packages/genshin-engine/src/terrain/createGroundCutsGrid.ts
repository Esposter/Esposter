import type { GroundCuts } from "#src/models/terrain/GroundCuts";
import type { GroundCutsGrid } from "#src/models/terrain/GroundCutsGrid";

// A ground's cuts laid out over the rectangle they lie in, a node no run holds at no depth
export const createGroundCutsGrid = ({ runs, spacing }: GroundCuts): GroundCutsGrid => {
  if (runs.length === 0) return { column: 0, columnCount: 0, depths: new Float32Array(), row: 0, spacing };
  let [firstColumn, firstRow, endColumn, endRow] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const { column, depths, row } of runs) {
    firstColumn = Math.min(firstColumn, column);
    firstRow = Math.min(firstRow, row);
    endColumn = Math.max(endColumn, column + depths.length);
    endRow = Math.max(endRow, row + 1);
  }
  const columnCount = endColumn - firstColumn;
  const gridDepths = new Float32Array(columnCount * (endRow - firstRow));
  for (const { column, depths, row } of runs)
    gridDepths.set(depths, (row - firstRow) * columnCount + column - firstColumn);
  return { column: firstColumn, columnCount, depths: gridDepths, row: firstRow, spacing };
};
