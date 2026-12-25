import type { MeshContour } from "#src/models/genshinAssets/fit/MeshContour";
import type { GroundPoint } from "genshin-engine";

// Contours' centres, each the middle of its line by length, and the turn from +x toward +z of the way they all spread
// Widest about their own centres
export const computeContourSpread = (contours: readonly MeshContour[]): { centres: GroundPoint[]; turn: number } => {
  let [spreadX, spreadZ, spreadCross] = [0, 0, 0];
  const centres = contours.map(({ corners, faces }): GroundPoint => {
    const centre: GroundPoint = { x: 0, z: 0 };
    let total = 0;
    const edges = faces.map((_face, edge) => {
      const start = corners[edge] ?? centre;
      const end = corners[(edge + 1) % corners.length] ?? centre;
      const middle: GroundPoint = { x: (start.x + end.x) / 2, z: (start.z + end.z) / 2 };
      const length = Math.hypot(end.x - start.x, end.z - start.z);
      centre.x += middle.x * length;
      centre.z += middle.z * length;
      total += length;
      return { end, length, middle, start };
    });
    if (total === 0) return corners[0] ?? centre;
    centre.x /= total;
    centre.z /= total;
    // An edge spreads as its ends and its middle do, the middle weighing four times an end: Simpson's rule, which is
    // Exact for a square
    for (const { end, length, middle, start } of edges)
      for (const { point, weight } of [
        { point: start, weight: length },
        { point: middle, weight: length * 4 },
        { point: end, weight: length },
      ]) {
        const [x, z] = [point.x - centre.x, point.z - centre.z];
        spreadX += weight * x * x;
        spreadZ += weight * z * z;
        spreadCross += weight * x * z;
      }
    return centre;
  });
  return { centres, turn: Math.atan2(2 * spreadCross, spreadX - spreadZ) / 2 };
};
