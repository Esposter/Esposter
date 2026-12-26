import type { GroundPoint, TerrainBounds } from "genshin-engine";

// Whether any of a box lies within a view's reach of its centre either way
export const checkIsBoxInView = (
  { maxX, maxZ, minX, minZ }: TerrainBounds,
  centre: GroundPoint,
  reach: number,
): boolean => maxX > centre.x - reach && minX < centre.x + reach && maxZ > centre.z - reach && minZ < centre.z + reach;
