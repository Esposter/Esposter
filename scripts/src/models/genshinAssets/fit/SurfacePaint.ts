import type { Vector } from "#src/models/shared/Vector";
import type { LoftShine } from "genshin-engine";

// What a part's material draws at a point of its surface, in linear light: the colour it paints there, and the light it
// Gives off of its own, none where it does not glow, and a crystal's `shine`. A leaf card draws nothing where its
// Texture cuts it out. `tile` names the paint of a building's own that shows there, its material and the quadrant of
// Its sheet, and is absent under snow
export interface SurfacePaint {
  colour: Vector;
  glow: Vector;
  isCutOut?: boolean | undefined;
  shine?: LoftShine | undefined;
  tile?: string | undefined;
}
