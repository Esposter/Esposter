import { computeScatterPoints, getTerrainTileColumn, getTerrainTileRow } from "genshin-engine/terrainWorker";

// The points of the plants on one finest tile: candidates scattered over its square, kept where the ground takes
// Plants above the water. Each point is an x and z pair relative to the tile's corner, and the tile's key seeds them
// So the same tile always scatters the same points
export const scatterTilePoints = ({
  candidateCount,
  checkIsGround,
  getHeight,
  key,
  size,
  spacing,
  waterLevel,
}: {
  candidateCount: number;
  checkIsGround: (height: number, worldX: number, worldZ: number) => boolean;
  getHeight: (x: number, z: number) => number;
  key: number;
  size: number;
  spacing: number;
  waterLevel: number;
}): Float32Array => {
  const left = getTerrainTileColumn(key) * size;
  const back = getTerrainTileRow(key) * size;
  return computeScatterPoints({
    candidateCount,
    checkIsAccepted: (x, z) => {
      const worldX = left + x;
      const worldZ = back + z;
      const height = getHeight(worldX, worldZ);
      if (height < waterLevel) return false;
      return checkIsGround(height, worldX, worldZ);
    },
    seed: key,
    size,
    spacing,
  });
};
