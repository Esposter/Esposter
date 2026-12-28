import type { SurfaceMesh } from "#src/models/genshinAssets/fit/SurfaceMesh";
import type { Vector } from "#src/models/shared/Vector";

import { createSurfaceBvh } from "#src/services/genshinAssets/fit/createSurfaceBvh";
import { Vector3 } from "three";

// How far a point lies from a surface and the triangle nearest it, exactly and not from points spread over it, so a
// Sparse sample of a wall fifty metres long reads its own distance and not the gap between two samples
export const createSurfaceDistance = (
  mesh: SurfaceMesh,
): ((point: Readonly<Vector>) => { distance: number; face: number }) => {
  const bvh = createSurfaceBvh(mesh);
  const from = new Vector3();
  return (point) => {
    const { distance = Infinity, faceIndex: face = 0 } = bvh.closestPointToPoint(from.set(...point)) ?? {};
    return { distance, face };
  };
};
