import type { SurfaceMesh } from "#src/models/genshinAssets/fit/SurfaceMesh";
import type { Vector } from "#src/models/shared/Vector";

import { createSurfaceBvh } from "#src/services/genshinAssets/fit/createSurfaceBvh";
import { FrontSide, Ray } from "three";

// Whether a surface is what is seen at a point by one who looks at it down a normal: a triangle of it faces them there,
// No farther before the point or behind it than the reach. One that stands beside the point, however near, or that
// Faces away, leaves a hole there
export const createSurfaceCover = (
  mesh: SurfaceMesh,
): ((point: Readonly<Vector>, normal: Readonly<Vector>, reach: number) => boolean) => {
  const bvh = createSurfaceBvh(mesh);
  const ray = new Ray();
  return (point, normal, reach) => {
    ray.direction.set(...normal).normalize();
    ray.origin.set(...point).addScaledVector(ray.direction, reach);
    ray.direction.negate();
    return Boolean(bvh.raycastFirst(ray, FrontSide, 0, 2 * reach));
  };
};
