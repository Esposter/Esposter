import type { CraftingProgress } from "#src/models/crafting/CraftingProgress";
import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { GenshinSaveState } from "#src/models/save/GenshinSaveState";

import { defineStore } from "pinia";
import { shallowRef } from "vue";

const createCraftingProgress = (): CraftingProgress => ({ learnedRecipeIds: [] });
// The bench's crafting the player holds: the instructions learned and the count each recipe has crafted. The session
// Starts it with the save's and stops it as it unmounts, and a craft or a learned instruction is a grant the save takes
export const useWorldCraftingStore = defineStore("world/crafting", () => {
  const craftedCountMap = shallowRef<ReadonlyMap<number, number>>(new Map());
  const craftingProgress = shallowRef<CraftingProgress>(createCraftingProgress());
  const start = (saved: Pick<GenshinSaveState, "craftedCountMap" | "craftingProgress">) => {
    craftedCountMap.value = saved.craftedCountMap;
    craftingProgress.value = saved.craftingProgress;
  };
  const stop = () => {
    craftedCountMap.value = new Map();
    craftingProgress.value = createCraftingProgress();
  };
  // The instructions learned and the count each recipe has crafted, as the save holds them
  const toSave = (): Pick<GenshinSave, "crafting"> => ({
    crafting: {
      craftedCounts: Object.fromEntries(craftedCountMap.value),
      learnedRecipeIds: craftingProgress.value.learnedRecipeIds,
    },
  });

  return { craftedCountMap, craftingProgress, start, stop, toSave };
});
