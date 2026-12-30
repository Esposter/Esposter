import type { ResidentBodyType } from "#src/models/world/ResidentBodyType";
import type { GroundPoint } from "genshin-engine";
import type { InteractionPrompt } from "genshin-interface";

// A thing in the world the character can act on: its prompt, and the point it stands on the ground at, over which its
// Height offset lifts it. It holds no height of its own, since only a thing near the body or drawn has it read, so a
// Region's ground arriving makes no list of them again. A resident carries its body type, which its stand-in is drawn
// As, and nothing else does
export interface Interactable extends InteractionPrompt {
  bodyType?: ResidentBodyType | undefined;
  heightOffset?: number | undefined;
  position: GroundPoint;
}
