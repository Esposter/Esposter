import type { Vector } from "#src/models/shared/Vector";

// Where a part that gives off light stands, and the mean of what its lit pieces give off, in linear light
export interface LitPlace {
  glow: Vector;
  position: Vector;
}
