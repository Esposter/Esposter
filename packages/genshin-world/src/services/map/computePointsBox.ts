import type { GroundPoint, TerrainBounds } from "genshin-engine";

// The box round every one of the points, of which there is at least one
export const computePointsBox = (points: readonly GroundPoint[]): TerrainBounds => {
  const xs = points.map(({ x }) => x);
  const zs = points.map(({ z }) => z);
  return { maxX: Math.max(...xs), maxZ: Math.max(...zs), minX: Math.min(...xs), minZ: Math.min(...zs) };
};
