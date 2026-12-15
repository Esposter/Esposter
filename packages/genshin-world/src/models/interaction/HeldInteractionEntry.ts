import type { Interactable } from "#src/models/interaction/Interactable";
import type { InteractionKind } from "genshin-interface";

// An entry as the store holds it: its kind and order, and the dispatch that matches an interactable once and runs with
// What the match found, so the store is not typed by each owner's item
export interface HeldInteractionEntry {
  dispatch: (interactable: Interactable) => boolean;
  kind: InteractionKind;
  order: number;
}
