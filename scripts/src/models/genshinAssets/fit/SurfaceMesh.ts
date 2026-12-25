import type { Vector } from "#src/models/shared/Vector";

// A surface as its corners and the triangles they make, each triangle its corners' indices
export interface SurfaceMesh {
  faces: Vector[];
  vertices: Vector[];
}
