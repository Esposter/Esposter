import type { GroundPoint } from "genshin-engine";

// One line a level cut leaves on a mesh: its corners in order, each as x and z in the cut's own plane, and the face
// Each edge between two of them lies on. A closed one ends where it starts, its last corner's edge leading back to the
// First
export interface MeshContour {
  corners: GroundPoint[];
  faces: number[];
  isClosed: boolean;
}
