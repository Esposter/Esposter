import type { GroundPieceSquare } from "#src/models/world/GroundPieceSquare";
import type { TerrainBounds } from "genshin-engine";

// The square a box is fitted over: centred on the box and as wide as its longer side
export const getBoundsSquare = ({ maxX, maxZ, minX, minZ }: TerrainBounds): GroundPieceSquare => ({
  centre: { x: (minX + maxX) / 2, z: (minZ + maxZ) / 2 },
  half: Math.max(maxX - minX, maxZ - minZ) / 2,
});
