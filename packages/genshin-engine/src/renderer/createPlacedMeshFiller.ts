import type { PlacedGeometry } from "#src/models/collision/PlacedGeometry";
import type { PlacedMeshFiller } from "#src/models/renderer/PlacedMeshFiller";
import type { Material } from "three";

import { BatchedMesh, Sphere } from "three";

const sphere = new Sphere();
// Every copy of every geometry given in one mesh under one material, so a city of hundreds of parts builds one program,
// Filled a geometry at a time. Each copy is culled on its own against the camera that draws it, a shadow's included,
// And the copies of a geometry are placed one after another, so those in view are drawn as one instanced draw. The
// Geometries must hold the same attributes, and are copied, so the mesh's owner disposes of it alone
export const createPlacedMeshFiller = (
  placedGeometries: readonly PlacedGeometry[],
  material: Material,
): PlacedMeshFiller => {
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
  let placedCount = 0;
  const placeNext = (): boolean => {
    const placedGeometry = placedGeometries[placedCount];
    if (!placedGeometry) {
      mesh.computeBoundingSphere();
      // The renderer orders its draws by the geometry's own
      mesh.geometry.boundingSphere = mesh.boundingSphere;
      return false;
    }
    placedCount++;
    const geometryId = mesh.addGeometry(placedGeometry.geometry);
    // Measured as each is placed, and the whole mesh's from them last, or the frame that first draws the mesh would
    // Measure every corner of it to cull it
    mesh.getBoundingSphereAt(geometryId, sphere);
    for (const matrix of placedGeometry.matrices) mesh.setMatrixAt(mesh.addInstance(geometryId), matrix);
    return true;
  };
  return { mesh, placeNext };
};
