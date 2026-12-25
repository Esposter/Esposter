import type { Box3, Vector3 } from "three";

// One place a mesh stands in the witness, in the world's own axes: the box round it over all its materials, and where
// Its origin is
export interface WitnessPlacement {
  box: Box3;
  mesh: string;
  position: Vector3;
}
