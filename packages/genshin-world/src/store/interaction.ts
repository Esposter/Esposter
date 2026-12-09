import type { Interactable } from "#src/models/interaction/Interactable";
import type { InteractionDispatchEntry } from "#src/models/interaction/InteractionDispatchEntry";

import { defineStore } from "pinia";

// What using the interactable the player is prompted on does. Each feature registers the entries for the kinds it acts
// on, at its order, and the first entry of the interactable's kind that matches runs, so the owners of a kind need no
// shared table between them
export const useWorldInteractionStore = defineStore("world/interaction", () => {
  // Replaced rather than pushed to, and an entry takes its order's place, so an owner that registers again replaces its
  // Entry instead of doubling it
  let entries: InteractionDispatchEntry[] = [];
  const register = (entry: InteractionDispatchEntry) => {
    const others = entries.filter(({ order }) => order !== entry.order);
    const index = others.findIndex(({ order }) => order > entry.order);
    entries = index === -1 ? [...others, entry] : [...others.slice(0, index), entry, ...others.slice(index)];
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
