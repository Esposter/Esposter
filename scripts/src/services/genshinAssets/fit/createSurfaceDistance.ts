import type { SurfaceMesh } from "#src/models/genshinAssets/fit/SurfaceMesh";
import type { Vector } from "#src/models/shared/Vector";

import { BufferAttribute, BufferGeometry, Vector3 } from "three";
import { MeshBVH } from "three-mesh-bvh";

// How far a point lies from a surface and the triangle nearest it, exactly and not from points spread over it, so a
// Sparse sample of a wall fifty metres long reads its own distance and not the gap between two samples
export const createSurfaceDistance = ({
  faces,
  vertices,
}: SurfaceMesh): ((point: Readonly<Vector>) => { distance: number; face: number }) => {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(vertices.flat()), 3));
  geometry.setIndex(faces.flat());
  // The triangles are kept in the order given, so the one found is named by its index among them
  const bvh = new MeshBVH(geometry, { indirect: true });
  const from = new Vector3();
  return (point) => {
    const { distance = Infinity, faceIndex: face = 0 } = bvh.closestPointToPoint(from.set(...point)) ?? {};
    return { distance, face };
  };
};
