import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { Ref } from "vue";

import { EMPTY_GENSHIN_SAVE } from "#src/services/save/constants";
import { defineStore } from "pinia";
import { shallowRef, watch } from "vue";

// The save as its owners hold it. Each owner registers its toSave once its store is set up.
// The save sync collects every registration in the order they were made, each merged over the one before.
// A slice no owner has registered reads as the empty save's.
// The sync's own slices still come after it, so they replace it.
// Held in a shallow ref, so a registration made once the sync is running is collected by the next change too
export const useWorldSaveStore = defineStore("world/save", () => {
  const savers = shallowRef<readonly (() => Partial<GenshinSave>)[]>([]);
  const grantRevision = shallowRef(0);
  const register = (toSave: () => Partial<GenshinSave>, ...grantSources: Ref<unknown>[]) => {
    // Watch in the owner's scope from registration onward. A late registration is silent, and the
    // Sync batches every change in a tick even when more than one owner contributed to the grant.
    if (grantSources.length > 0)
      watch(
        grantSources,
        () => {
          grantRevision.value++;
        },
        { flush: "sync" },
      );
    savers.value = [...savers.value, toSave];
  };
  const toSave = (): GenshinSave => {
    const save: GenshinSave = { ...EMPTY_GENSHIN_SAVE };
    for (const saver of savers.value) Object.assign(save, saver());
    return save;
  };
  // The registered list is read by the key guard in save.test.ts, which the collected save alone cannot run
  return { grantRevision, register, savers, toSave };
});
