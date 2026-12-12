import type { GenshinSave } from "#src/models/save/GenshinSave";

import { EMPTY_GENSHIN_SAVE } from "#src/services/save/constants";
import { defineStore } from "pinia";
import { shallowRef } from "vue";

// The save as its owners hold it. Each owner registers its toSave once its store is set up, and the save sync collects
// Every registration in the order they were made, each merged over the one before. A slice no owner has registered
// Reads as the empty save's, so the sync's own slices still come after and replace it. Held in a shallow ref, so a
// Registration made once the sync is running is collected by the next change too
export const useWorldSaveStore = defineStore("world/save", () => {
  const savers = shallowRef<readonly (() => Partial<GenshinSave>)[]>([]);
  const register = (toSave: () => Partial<GenshinSave>) => {
    savers.value = [...savers.value, toSave];
  };
  const toSave = (): GenshinSave => {
    const save: GenshinSave = { ...EMPTY_GENSHIN_SAVE };
    for (const saver of savers.value) Object.assign(save, saver());
    return save;
  };
  return { register, toSave };
});
