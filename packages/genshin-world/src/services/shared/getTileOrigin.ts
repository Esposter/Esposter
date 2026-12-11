import { getTerrainTileColumn, getTerrainTileRow } from "genshin-engine/terrainWorker";

// The world position of a finest tile's corner nearest the origin, read off its key's column and row, so the scatter
// And the plants read the ground over the same square
export const getTileOrigin = (key: number, size: number): { back: number; left: number } => ({
  back: getTerrainTileRow(key) * size,
  left: getTerrainTileColumn(key) * size,
});
