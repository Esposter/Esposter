import type { Vector } from "#src/models/shared/Vector";

// What a part's material draws at a point of its surface, in linear light: the colour it paints there, and the light it
// Gives off of its own, none where it does not glow
export interface SurfacePaint {
  colour: Vector;
  glow: Vector;
}
