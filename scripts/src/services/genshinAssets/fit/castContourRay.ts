import type { MeshContour } from "#src/models/genshinAssets/fit/MeshContour";
import type { GroundPoint } from "genshin-engine";

// How far off a ray, in metres, a corner still counts as on it, so an edge lying along the ray is met
const ON_RAY_METRES = 1e-7;
// Where a ray from a centre, at a turn from +x toward +z, leaves a contour: how far out its farthest meeting with it
// Lies, and the edge it lies on. None where the ray misses
export const castContourRay = (
  { corners, faces }: MeshContour,
  centre: GroundPoint,
  turn: number,
): { edge: number; reach: number } | undefined => {
  const [directionX, directionZ] = [Math.cos(turn), Math.sin(turn)];
  let farthest: { edge: number; reach: number } | undefined;
  for (let edge = 0; edge < faces.length; edge++) {
    const [first, second] = [edge, (edge + 1) % corners.length].map((index) => {
      const { x, z } = corners[index] ?? centre;
      const side = (z - centre.z) * directionX - (x - centre.x) * directionZ;
      return {
        reach: (x - centre.x) * directionX + (z - centre.z) * directionZ,
        side: Math.abs(side) < ON_RAY_METRES ? 0 : side,
      };
    });
    if (!first || !second || first.side * second.side > 0) continue;
    const reach =
      first.side === second.side
        ? Math.max(first.reach, second.reach)
        : first.reach + ((second.reach - first.reach) * first.side) / (first.side - second.side);
    if (reach >= (farthest?.reach ?? 0)) farthest = { edge, reach };
  }
  return farthest;
};
