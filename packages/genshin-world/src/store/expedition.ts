import type { Expedition } from "#src/models/expedition/Expedition";

import { defineStore } from "pinia";
import { shallowRef } from "vue";

// The expeditions out from the Adventurers' Guild, held for the session so a reload empties them. The session stops it
// As it unmounts
export const useWorldExpeditionStore = defineStore("world/expedition", () => {
  const expeditions = shallowRef<Expedition[]>([]);
  const stop = () => {
    expeditions.value = [];
  };

  return { expeditions, stop };
});
