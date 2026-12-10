import type { Interactable } from "#src/models/interaction/Interactable";
import type { InteractionKind } from "genshin-interface";

// What one owner does with the interactable the player is prompted on: the entry runs for an interactable of its kind
// That it matches, and the first such entry in its order runs. A kind's specific entries are ordered before its general
// One, which matches every interactable of the kind. Matching returns the item it found, or nothing where the entry
// Does not apply, and the run is handed that item, so the owner searches its list once
export interface InteractionDispatchEntry<Match> {
  kind: InteractionKind;
  matches: (interactable: Interactable) => Match;
  order: number;
  run: (interactable: Interactable, match: NonNullable<Match>) => void;
}
