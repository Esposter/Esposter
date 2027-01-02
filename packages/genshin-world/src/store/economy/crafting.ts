import type { CraftingProgress } from "#src/models/crafting/CraftingProgress";
import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { GenshinSaveState } from "#src/models/save/GenshinSaveState";

import { InteractionDispatchOrder } from "#src/models/interaction/InteractionDispatchOrder";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { useWorldInteractionStore } from "#src/store/session/interaction";
import { useWorldSaveStore } from "#src/store/session/save";
import { useWorldScreenStore } from "#src/store/session/screen";
import { InteractionKind } from "genshin-interface";
import { defineStore } from "pinia";
import { shallowRef } from "vue";

const createCraftingProgress = (): CraftingProgress => ({ learnedRecipeIds: [] });
// The bench's crafting the player holds: the instructions learned and the count each recipe has crafted. The session
// Starts it with the save's and stops it as it unmounts, and a craft or a learned instruction is a grant the save takes
export const useWorldCraftingStore = defineStore("world/crafting", () => {
  const worldSaveStore = useWorldSaveStore();
  const { register } = worldSaveStore;
  const craftedCountMap = shallowRef<ReadonlyMap<number, number>>(new Map());
  const craftingProgress = shallowRef<CraftingProgress>(createCraftingProgress());
  const worldInteractionStore = useWorldInteractionStore();
  const { register: registerInteraction } = worldInteractionStore;
  const worldScreenStore = useWorldScreenStore();
  const start = (saved: Pick<GenshinSaveState, "craftedCountMap" | "craftingProgress">) => {
    craftedCountMap.value = saved.craftedCountMap;
    craftingProgress.value = saved.craftingProgress;
    // The bench is the general case of a use, the prompts of the other uses, such as the forge, being matched first
    registerInteraction({
      kind: InteractionKind.Use,
      matches: () => true,
      order: InteractionDispatchOrder.Use,
      run: () => {
        worldScreenStore.screenKind = ScreenKind.Crafting;
      },
    });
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

  register(toSave, craftedCountMap, craftingProgress);
  return { craftedCountMap, craftingProgress, start, stop };
});
