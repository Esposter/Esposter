import type { ResidentBodyType } from "#src/models/world/ResidentBodyType";
import type { InteractionPrompt } from "genshin-interface";
import type { Vector3Like } from "three";

// A thing in the world the character can act on: its prompt, and where it stands in world metres. A resident carries
// Its body type, which its stand-in is drawn as, and nothing else does
export interface Interactable extends InteractionPrompt {
  bodyType?: ResidentBodyType | undefined;
  position: Vector3Like;
}
