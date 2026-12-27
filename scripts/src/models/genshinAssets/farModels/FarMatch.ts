import type { Vector } from "#src/models/shared/Vector";

// A point a part and a far model share: the colour the part's material paints it, and the one the game bakes there
export interface FarMatch {
  colour: Vector;
  farColour: Vector;
}
