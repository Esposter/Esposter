import type { QuaternionTuple, Vector3Tuple } from "three";

// A soft disc of light hung round a lamp or over a street: its place, its size each way as the game scales its disc,
// And the colour of the light it adds to what is behind it
export interface Halo {
  // Absent for lit air, a mist over a street or round a palace, which glows in the haze's own colour
  color?: number | undefined;
  // Whether it turns to face the camera. One that does not stands as it is placed, and fades as it is seen edge on
  isFacing?: boolean | undefined;
  position: Vector3Tuple;
  rotation: QuaternionTuple;
  scale: Vector3Tuple;
}
