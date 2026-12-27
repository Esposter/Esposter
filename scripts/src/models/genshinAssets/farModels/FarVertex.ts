import type { Vector } from "#src/models/shared/Vector";

// A vertex of a far model in its region's own frame: where it stands, which way its surface looks and the colour the
// Game bakes there, the surface's own in linear light
export interface FarVertex {
  colour: Vector;
  normal: Vector;
  position: Vector;
}
