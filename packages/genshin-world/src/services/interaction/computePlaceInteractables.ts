import type { Interactable } from "#src/models/interaction/Interactable";
import type { GroundPoint } from "genshin-engine";

import { InteractionKind } from "genshin-interface";

// A place's row of the prompts, used on the ground beneath it and named by the game's own text. A place the scene group
// Record does not hold offers none
export const computePlaceInteractables = (
  id: string,
  place: { position: GroundPoint } | undefined,
  name: string,
): Interactable[] => (place ? [{ id, kind: InteractionKind.Use, name, position: place.position }] : []);
