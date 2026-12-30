import { createTerrainIndexArray } from "#src/terrain/createTerrainIndexArray";

// The triangles of one tile's grid, which every tile shares since every tile is the same grid: two per cell, each
// Wound counter-clockwise seen from above
export const computeTerrainIndices = (cellsPerSide: number): Uint16Array | Uint32Array => {
  const side = cellsPerSide + 1;
  const indices = createTerrainIndexArray(cellsPerSide * cellsPerSide * 6, side * side);
  let cursor = 0;
  for (let row = 0; row < cellsPerSide; row++)
    for (let column = 0; column < cellsPerSide; column++) {
      const topLeft = row * side + column;
      const bottomLeft = topLeft + side;
      indices[cursor++] = topLeft;
      indices[cursor++] = bottomLeft;
      indices[cursor++] = topLeft + 1;
      indices[cursor++] = topLeft + 1;
      indices[cursor++] = bottomLeft;
      indices[cursor++] = bottomLeft + 1;
    }
  return indices;
};
