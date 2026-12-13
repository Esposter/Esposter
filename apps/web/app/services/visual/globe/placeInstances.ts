import type { InstancedMesh } from "three";

import { placeOnSurface } from "#src/services/visual/globe/placeOnSurface";
import { Object3D } from "three";

// Sets each instance's matrix to its point on the surface, in the order of the points
export const placeInstances = (mesh: InstancedMesh, points: readonly { lat: number; lng: number }[]) => {
  const dummy = new Object3D();
  for (const [index, { lat, lng }] of points.entries()) {
    placeOnSurface(dummy, lat, lng);
    mesh.setMatrixAt(index, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
};
