import type { Quaternion } from "three";

// How a mesh stands in a picture, both a unit wide: the turn that faces it to the viewer, how many pictures its longest
// Side would span, and where its middle stands off the picture's, x to the right and y up
export interface MeshPose {
  scale: number;
  turn: Quaternion;
  x: number;
  y: number;
}
