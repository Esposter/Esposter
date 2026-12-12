import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { GenshinSaveState } from "#src/models/save/GenshinSaveState";

import { useWorldSaveStore } from "#src/store/session/save";
import { defineStore } from "pinia";
import { shallowRef } from "vue";

// The tips the world has shown, each once by its id, and the tips it has triggered and not yet shown. Both are kept
// With the save. The composable that triggers and shows them reads these, and the save collects them as they change
export const useWorldTipsStore = defineStore("world/tips", () => {
  const worldSaveStore = useWorldSaveStore();
  const { register } = worldSaveStore;
  const shownTipIds = shallowRef<ReadonlySet<number>>(new Set());
  const queuedTipIds = shallowRef<readonly number[]>([]);
  const start = (savedState: Pick<GenshinSaveState, "queuedTipIds" | "shownTipIds">) => {
    shownTipIds.value = savedState.shownTipIds;
    queuedTipIds.value = savedState.queuedTipIds;
  };
  const stop = () => {
    shownTipIds.value = new Set();
    queuedTipIds.value = [];
  };
  const toSave = (): Pick<GenshinSave, "tips"> => ({
    tips: { queued: [...queuedTipIds.value], shown: [...shownTipIds.value] },
  });
  register(toSave);
  return { queuedTipIds, shownTipIds, start, stop };
});
