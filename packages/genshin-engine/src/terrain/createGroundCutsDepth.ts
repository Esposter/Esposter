import type { GroundCutsGrid } from "#src/models/terrain/GroundCutsGrid";

import { blendGridNodes } from "#src/terrain/blendGridNodes";
import { GROUND_CUT_STEPS_PER_METRE } from "#src/terrain/constants";

// Nodes along a side of the one cell a point stands in
const CELL_NODES = 2;
// How far a ground is lowered at any x and z: its nodes' depths, blended across the cell a point stands in. Past the
// Grid it is not lowered
export const createGroundCutsDepth = ({
  column: firstColumn,
  columnCount,
  depths,
  row: firstRow,
  spacing,
}: GroundCutsGrid): ((x: number, z: number) => number) => {
  // The cell's four depths, written again at each read
  const cellDepths = Array.from({ length: CELL_NODES * CELL_NODES }, () => 0);
  return (x, z) => {
    const column = Math.floor(x / spacing);
    const row = Math.floor(z / spacing);
    for (let node = 0; node < cellDepths.length; node++) {
      const gridColumn = column + (node % CELL_NODES) - firstColumn;
      const gridRow = row + Math.floor(node / CELL_NODES) - firstRow;
      // A column past a row's end would read the next row's nodes, where a row past the grid reads none
      const isInRow = gridColumn >= 0 && gridColumn < columnCount;
      cellDepths[node] = isInRow ? (depths[gridRow * columnCount + gridColumn] ?? 0) / GROUND_CUT_STEPS_PER_METRE : 0;
    }
    return blendGridNodes(cellDepths, CELL_NODES, CELL_NODES, x / spacing - column, z / spacing - row);
  };
};
