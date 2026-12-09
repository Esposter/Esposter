import type { Interactable } from "#src/models/interaction/Interactable";
import type { InteractionKind } from "genshin-interface";

// What one owner does with the interactable the player is prompted on: the entry runs for an interactable of its kind
// That it matches, and the first such entry in its order runs. A kind's specific entries are ordered before its general
// One, which matches every interactable of the kind
export interface InteractionDispatchEntry {
  kind: InteractionKind;
  matches: (interactable: Interactable) => boolean;
  order: number;
  run: (interactable: Interactable) => void;
}
