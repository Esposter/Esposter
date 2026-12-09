import type { CookingProgress } from "#src/models/cooking/CookingProgress";
import type { CookingRecipe } from "#src/models/cooking/CookingRecipe";
import type { ProcessingJob } from "#src/models/cooking/ProcessingJob";
import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { SceneGroupPlace } from "#src/models/sceneGroup/SceneGroupPlace";

import { InteractionDispatchOrder } from "#src/models/interaction/InteractionDispatchOrder";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { COOKING_PROCESSING_INTERACTABLE_ID, COOKING_STOVE_INTERACTABLE_ID } from "#src/services/cooking/constants";
import { listOpenCookingRecipes } from "#src/services/cooking/listOpenCookingRecipes";
import { readCookingRecipes } from "#src/services/cooking/readCookingRecipes";
import { readMondstadtCookingStovePlace } from "#src/services/cooking/readMondstadtCookingStovePlace";
import { toProcessingJobSaves } from "#src/services/save/toProcessingJobSaves";
import { createUnlockItemMap } from "#src/services/shared/createUnlockItemMap";
import { useWorldInteractionStore } from "#src/store/interaction";
import { useWorldScreenStore } from "#src/store/screen";
import { useWorldSessionStore } from "#src/store/session";
import { getResultAsync, getSynchronizedFunction } from "@esposter/shared";
import { InteractionKind } from "genshin-interface";
import { defineStore, storeToRefs } from "pinia";
import { computed, shallowRef } from "vue";

const createCookingProgress = (): CookingProgress => ({ learnedRecipeIds: [], proficiencies: {} });
// A read that fails is logged and left unset
const read = <T>(readTable: () => Promise<T>, setTable: (table: T) => void) => {
  getSynchronizedFunction(() =>
    getResultAsync(readTable).match(setTable, (error) => {
      console.error(error);
    }),
  )();
};
// The cooking recipes and the stove's place in Mondstadt, each
// Read from the hosted game data once the world is ready, with the progress the save holds: the recipes learned and
// The proficiency in each, and the processing jobs running. The bag's use of an instruction item and the stove's prompt
// Read it, and the session starts it before the save watches it and stops it as it unmounts
export const useWorldCookingStore = defineStore("world/cooking", () => {
  const worldInteractionStore = useWorldInteractionStore();
  const { register: registerInteraction } = worldInteractionStore;
  const worldScreenStore = useWorldScreenStore();
  const { screenKind } = storeToRefs(worldScreenStore);
  const worldSessionStore = useWorldSessionStore();
  const cookingProgress = shallowRef<CookingProgress>(createCookingProgress());
  const processingJobs = shallowRef<Record<number, ProcessingJob>>({});
  const cookingRecipes = shallowRef<CookingRecipe[]>([]);
  const cookingStovePlace = shallowRef<SceneGroupPlace>();
  const cookingRecipe = shallowRef<CookingRecipe>();
  // The dishes the cook knows at the stove, the one on the screen being the first of them when it opens
  const openCookingRecipes = shallowRef<CookingRecipe[]>([]);
  // The dish each instruction item teaches, by the item's id, read off the dishes' unlock items
  const instructionRecipeMap = computed(() => createUnlockItemMap(cookingRecipes.value));
  const start = (saved: { cookingProgress: CookingProgress; processingJobs: Record<number, ProcessingJob> }) => {
    ({ cookingProgress: cookingProgress.value, processingJobs: processingJobs.value } = saved);
    // The stove opens the cook's recipes, the first of which is on the screen, and the processing station its jobs
    registerInteraction({
      kind: InteractionKind.Activate,
      matches: ({ id }) => id === COOKING_STOVE_INTERACTABLE_ID,
      order: InteractionDispatchOrder.ActivateCookingStove,
      run: () => {
        openCookingRecipes.value = listOpenCookingRecipes(cookingRecipes.value, cookingProgress.value);
        cookingRecipe.value = openCookingRecipes.value[0];
        if (cookingRecipe.value) screenKind.value = ScreenKind.Cooking;
      },
    });
    registerInteraction({
      kind: InteractionKind.Activate,
      matches: ({ id }) => id === COOKING_PROCESSING_INTERACTABLE_ID,
      order: InteractionDispatchOrder.ActivateCookingProcessing,
      run: () => {
        screenKind.value = ScreenKind.Processing;
      },
    });
    worldSessionStore.onWorldReady(() => {
      const { gameDataBaseUrl } = worldSessionStore;
      read(
        () => readCookingRecipes(gameDataBaseUrl),
        (recipes) => {
          cookingRecipes.value = recipes;
        },
      );
      read(
        () => readMondstadtCookingStovePlace(gameDataBaseUrl),
        (place) => {
          cookingStovePlace.value = place;
        },
      );
    });
  };
  const stop = () => {
    cookingProgress.value = createCookingProgress();
    processingJobs.value = {};
    cookingRecipes.value = [];
    cookingStovePlace.value = undefined;
    cookingRecipe.value = undefined;
    openCookingRecipes.value = [];
  };
  // The recipes learned, the proficiency in each and the processing jobs running, as the save holds them
  const toSave = (): Pick<GenshinSave, "cooking"> => ({
    cooking: {
      learnedRecipeIds: cookingProgress.value.learnedRecipeIds,
      processingJobs: toProcessingJobSaves(processingJobs.value),
      proficiencies: cookingProgress.value.proficiencies,
    },
  });

  return {
    cookingProgress,
    cookingRecipe,
    cookingRecipes,
    cookingStovePlace,
    instructionRecipeMap,
    openCookingRecipes,
    processingJobs,
    start,
    stop,
    toSave,
  };
});
