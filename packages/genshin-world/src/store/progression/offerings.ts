import type { OfferingProgressSave } from "#src/models/offering/OfferingProgressSave";
import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { GenshinSaveState } from "#src/models/save/GenshinSaveState";

import { useWorldSaveStore } from "#src/store/session/save";
import { defineStore } from "pinia";
import { shallowRef } from "vue";

// Each offering's progress by its kind, which an offering the player has not offered to holds none of. The session
// Starts it with the save's and stops it as it unmounts, and the save collects it as it changes
export const useWorldOfferingsStore = defineStore("world/offerings", () => {
  const worldSaveStore = useWorldSaveStore();
  const { register } = worldSaveStore;
  const offeringProgressMap = shallowRef<ReadonlyMap<string, OfferingProgressSave>>(new Map());
  const start = (savedState: Pick<GenshinSaveState, "offeringProgressMap">) => {
    offeringProgressMap.value = savedState.offeringProgressMap;
  };
  const stop = () => {
    offeringProgressMap.value = new Map();
  };
  const toSave = (): Pick<GenshinSave, "offerings"> => ({ offerings: Object.fromEntries(offeringProgressMap.value) });
  register(toSave, offeringProgressMap);
  return { offeringProgressMap, start, stop };
});
