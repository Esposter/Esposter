import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { GenshinSaveState } from "#src/models/save/GenshinSaveState";

import { InitialBannerKindWishPityMap } from "#src/services/wish/InitialBannerKindWishPityMap";
import { useWorldSaveStore } from "#src/store/session/save";
import { defineStore } from "pinia";
import { ref, shallowRef } from "vue";

// A copy of the initial pity, since a session writes the counters it holds and must never write the module's constant
const createWishPityMap = (): GenshinSaveState["wishPityMap"] => structuredClone(InitialBannerKindWishPityMap);
// The Wish counters the player holds: the copies of each character the wishes have granted, the pity each banner's
// Wishes have built, and the wishes made. A Wish's spend and its pity are one save, and the session starts the store
// With the save's and stops it as it unmounts
export const useWorldWishStore = defineStore("world/wish", () => {
  const worldSaveStore = useWorldSaveStore();
  const { register } = worldSaveStore;
  const characterCopyCountMap = shallowRef<ReadonlyMap<number, number>>(new Map());
  const wishHistory = ref<GenshinSaveState["wishHistory"]>([]);
  const wishPityMap = ref<GenshinSaveState["wishPityMap"]>(createWishPityMap());
  const start = (saved: Pick<GenshinSaveState, "characterCopyCountMap" | "wishHistory" | "wishPityMap">) => {
    characterCopyCountMap.value = saved.characterCopyCountMap;
    wishHistory.value = saved.wishHistory;
    wishPityMap.value = saved.wishPityMap;
  };
  const stop = () => {
    characterCopyCountMap.value = new Map();
    wishHistory.value = [];
    wishPityMap.value = createWishPityMap();
  };
  // The wishes made and the pity each banner holds, as the save holds them. The copies each character holds are saved
  // With the character, which reads them from the counters held here
  const toSave = (): Pick<GenshinSave, "wishHistory" | "wishPity"> => ({
    wishHistory: wishHistory.value,
    wishPity: wishPityMap.value,
  });

  register(toSave, wishPityMap);
  return { characterCopyCountMap, start, stop, wishHistory, wishPityMap };
});
