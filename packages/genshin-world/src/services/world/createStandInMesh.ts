import type { BufferGeometry, Material } from "three";

import { Mesh } from "three";

// A mesh of a geometry of no size, so drawing it shows nothing and builds the program its material draws that kind of
// Geometry by. Drawn while the world loads, it keeps the first region to arrive from building the program on the frame
// It is first seen
export const createStandInMesh = (geometry: BufferGeometry, material: Material): Mesh => {
  const mesh = new Mesh(geometry, material);
  // Nothing of it is ever in view, so it is drawn wherever the camera looks
  mesh.frustumCulled = false;
  return mesh;
};
