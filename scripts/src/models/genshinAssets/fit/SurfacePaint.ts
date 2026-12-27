import type { Vector } from "#src/models/shared/Vector";

// What a part's material draws at a point of its surface, in linear light: the colour it paints there, and the light it
// Gives off of its own, none where it does not glow. A leaf card draws nothing where its texture cuts it out. `tile`
// Names the paint of a building's own that shows there, its material and the quadrant of its sheet, and is absent under
// Snow
export interface SurfacePaint {
  colour: Vector;
  glow: Vector;
  isCutOut?: boolean | undefined;
  tile?: string | undefined;
}
