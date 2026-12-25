import type { PlacedGeometry } from "#src/models/collision/PlacedGeometry";
import type { Material } from "three";

import { BatchedMesh } from "three";

// Every copy of every geometry given in one mesh under one material, so a city of hundreds of parts builds one program.
// Each copy is culled on its own against the camera that draws it, a shadow's included, and the copies of a geometry
// Are placed one after another, so those in view are drawn as one instanced draw. The geometries must hold the same
// Attributes, and are copied, so the mesh's owner disposes of it alone
export const createPlacedMesh = (placedGeometries: readonly PlacedGeometry[], material: Material): BatchedMesh => {
  let copyCount = 0;
  let vertexCount = 0;
  let indexCount = 0;
  for (const { geometry, matrices } of placedGeometries) {
    copyCount += matrices.length;
    vertexCount += geometry.getAttribute("position").count;
    indexCount += geometry.getIndex()?.count ?? 0;
  }
  const mesh = new BatchedMesh(copyCount, vertexCount, indexCount, material);
  // Opaque parts need no order, and one kept by geometry is what lets the copies of each be drawn together
  mesh.sortObjects = false;
  for (const { geometry, matrices } of placedGeometries) {
    const geometryId = mesh.addGeometry(geometry);
    for (const matrix of matrices) mesh.setMatrixAt(mesh.addInstance(geometryId), matrix);
  }
  return mesh;
};
