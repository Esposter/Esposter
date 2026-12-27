import type { GroundCuts } from "#src/models/terrain/GroundCuts";

import { blendGridNodes } from "#src/terrain/blendGridNodes";

// Nodes along a side of the one cell a point stands in
const CELL_NODES = 2;
// The nodes a row's keys are apart. A node's key stays a small integer the engine's maps look up fastest, for every
// Node within eight thousand rows of the origin
const ROW_KEYS = 2 ** 16;
const getNodeKey = (column: number, row: number): number => row * ROW_KEYS + column;
// How far a ground is lowered at any x and z: its nodes' depths, blended across the cell a point stands in
export const createGroundCutsDepth = ({ runs, spacing }: GroundCuts): ((x: number, z: number) => number) => {
  const nodeDepthMap = new Map(
    runs.flatMap(({ column, depths, row }) =>
      depths.map((depth, index) => [getNodeKey(column + index, row), depth] as const),
    ),
  );
  // The cell's four depths, written again at each read
  const cellDepths = Array.from({ length: CELL_NODES * CELL_NODES }, () => 0);
  return (x, z) => {
    const column = Math.floor(x / spacing);
    const row = Math.floor(z / spacing);
    for (let node = 0; node < cellDepths.length; node++)
      cellDepths[node] =
        nodeDepthMap.get(getNodeKey(column + (node % CELL_NODES), row + Math.floor(node / CELL_NODES))) ?? 0;
    return blendGridNodes(cellDepths, CELL_NODES, CELL_NODES, x / spacing - column, z / spacing - row);
  };
};
