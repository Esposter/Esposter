import type { GroundCuts } from "#src/models/terrain/GroundCuts";
import type { GroundCutsGrid } from "#src/models/terrain/GroundCutsGrid";

import { GROUND_CUT_STEPS_PER_METRE } from "#src/terrain/constants";

// A ground's cuts laid out over the rectangle they lie in, a node no run holds at no depth
export const createGroundCutsGrid = ({ runs, spacing }: GroundCuts): GroundCutsGrid => {
  if (runs.length === 0) return { column: 0, columnCount: 0, depths: new Uint16Array(), row: 0, spacing };
  let [firstColumn, firstRow, endColumn, endRow] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const { column, depths, row } of runs) {
    firstColumn = Math.min(firstColumn, column);
    firstRow = Math.min(firstRow, row);
    endColumn = Math.max(endColumn, column + depths.length);
    endRow = Math.max(endRow, row + 1);
  }
  const columnCount = endColumn - firstColumn;
  const gridDepths = new Uint16Array(columnCount * (endRow - firstRow));
  for (const { column, depths, row } of runs) {
    const start = (row - firstRow) * columnCount + column - firstColumn;
    for (const [index, depth] of depths.entries())
      gridDepths[start + index] = Math.round(depth * GROUND_CUT_STEPS_PER_METRE);
  }
  return { column: firstColumn, columnCount, depths: gridDepths, row: firstRow, spacing };
};
