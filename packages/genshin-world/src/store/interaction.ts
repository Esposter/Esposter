import type { Interactable } from "#src/models/interaction/Interactable";
import type { InteractionDispatchEntry } from "#src/models/interaction/InteractionDispatchEntry";

import { insertByOrder } from "#src/services/shared/insertByOrder";
import { defineStore } from "pinia";

// What using the interactable the player is prompted on does. Each feature registers the entries for the kinds it acts
// On, at its order, and the first entry of the interactable's kind that matches runs, so the owners of a kind need no
// Shared table between them
export const useWorldInteractionStore = defineStore("world/interaction", () => {
  // Replaced rather than pushed to, and an entry takes its order's place, so an owner that registers again replaces its
  // Entry instead of doubling it
  let entries: InteractionDispatchEntry[] = [];
  const register = (entry: InteractionDispatchEntry) => {
    entries = insertByOrder(
      entries.filter(({ order }) => order !== entry.order),
      entry,
      ({ order }) => order,
    );
  };
  const dispatchInteraction = (interactable: Interactable | undefined) => {
    if (!interactable) return;
    entries.find(({ kind, matches }) => kind === interactable.kind && matches(interactable))?.run(interactable);
  };
  const stop = () => {
    entries = [];
  };
  return { dispatchInteraction, register, stop };
});
