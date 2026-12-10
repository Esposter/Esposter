import type { Interactable } from "#src/models/interaction/Interactable";
import type { InteractionDispatchEntry } from "#src/models/interaction/InteractionDispatchEntry";
import type { InteractionKind } from "genshin-interface";

import { insertByOrder } from "#src/services/shared/insertByOrder";
import { defineStore } from "pinia";

// An entry as the store holds it: its kind and order, and the dispatch that matches an interactable once and runs with
// What the match found, so the store is not typed by each owner's item
interface HeldInteractionEntry {
  dispatch: (interactable: Interactable) => boolean;
  kind: InteractionKind;
  order: number;
}

// What using the interactable the player is prompted on does. Each feature registers the entries for the kinds it acts
// On, at its order, and the first entry of the interactable's kind that matches runs, so the owners of a kind need no
// Shared table between them
export const useWorldInteractionStore = defineStore("world/interaction", () => {
  // Replaced rather than pushed to, and an entry takes its order's place, so an owner that registers again replaces its
  // Entry instead of doubling it
  let entries: HeldInteractionEntry[] = [];
  const register = <Match>({ kind, matches, order, run }: InteractionDispatchEntry<Match>) => {
    const dispatch = (interactable: Interactable): boolean => {
      const match = matches(interactable);
      if (!match) return false;
      run(interactable, match);
      return true;
    };
    entries = insertByOrder(
      entries.filter((entry) => entry.order !== order),
      { dispatch, kind, order },
      (entry) => entry.order,
    );
  };
  const dispatchInteraction = (interactable: Interactable | undefined) => {
    if (!interactable) return;
    for (const { dispatch, kind } of entries) if (kind === interactable.kind && dispatch(interactable)) return;
  };
  const stop = () => {
    entries = [];
  };
  return { dispatchInteraction, register, stop };
});
