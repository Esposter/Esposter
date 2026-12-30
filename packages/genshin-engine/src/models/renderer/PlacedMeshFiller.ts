import type { BatchedMesh } from "three";

// A placed mesh as it is filled, a geometry at a time, so what it holds can be copied in over frames. The mesh is drawn
// Only once it is whole, since the GPU is sent all of it when it is first drawn
export interface PlacedMeshFiller {
  mesh: BatchedMesh;
  // Copies the next geometry in and places each of its copies, or measures the mesh's bounds once every one is in, and
  // Answers whether anything is left
  placeNext: () => boolean;
}
