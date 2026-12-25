import type { Vector } from "#src/models/shared/Vector";

// A mesh with its edges numbered: each face's three corners among the vertices, and its three edges by their numbers,
// The first between its first two corners and the rest in turn, so two faces that meet at an edge name the same number
export interface EdgedMesh {
  faceEdges: readonly Vector[];
  faces: readonly Vector[];
  vertices: readonly Vector[];
}
