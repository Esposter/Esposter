import type { SurfaceMesh } from "#src/models/genshinAssets/fit/SurfaceMesh";

import { BufferAttribute, BufferGeometry } from "three";
import { MeshBVH } from "three-mesh-bvh";

// A surface's triangles in a tree that finds the one a point is nearest or a ray meets. They are kept in the order
// Given, so the one found is named by its index among them
export const createSurfaceBvh = ({ faces, vertices }: SurfaceMesh): MeshBVH => {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(vertices.flat()), 3));
  geometry.setIndex(faces.flat());
  return new MeshBVH(geometry, { indirect: true });
};
