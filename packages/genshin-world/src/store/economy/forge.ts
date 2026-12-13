import type { ForgeProgress } from "#src/models/forging/ForgeProgress";
import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { GenshinSaveState } from "#src/models/save/GenshinSaveState";
import type { SceneGroupPlace } from "#src/models/sceneGroup/SceneGroupPlace";

import { InteractionDispatchOrder } from "#src/models/interaction/InteractionDispatchOrder";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { computeForgeDefinitions } from "#src/services/forging/computeForgeDefinitions";
import { computeForgeWeapons } from "#src/services/forging/computeForgeWeapons";
import { FIRST_FORGE_RECIPE_ID, FORGE_CLOCK_INTERVAL_MS, FORGE_INTERACTABLE_ID } from "#src/services/forging/constants";
import { createForgeProgress } from "#src/services/forging/createForgeProgress";
import { readMondstadtBlacksmithPlace } from "#src/services/forging/readMondstadtBlacksmithPlace";
import { createUnlockItemMap } from "#src/services/shared/createUnlockItemMap";
import { useWorldInteractionStore } from "#src/store/session/interaction";
import { useWorldRecordsStore } from "#src/store/session/records";
import { useWorldSaveStore } from "#src/store/session/save";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { getResultAsync, getSynchronizedFunction } from "@esposter/shared";
import { useIntervalFn } from "@vueuse/core";
import { ForgeTab, InteractionKind } from "genshin-interface";
import { defineStore } from "pinia";
import { computed, ref, shallowRef } from "vue";

// The blacksmith's forge: the recipes the records hold as the forge opens, its place in Mondstadt once the world is
// Ready, and the amount, recipe and tab the player has picked. The progress holds the recipes learned, which the save
// Keeps, while its queues start empty on each load. The session starts it with the save's learned recipes
export const useWorldForgeStore = defineStore("world/forge", () => {
  const worldSaveStore = useWorldSaveStore();
  const { register } = worldSaveStore;
  const worldInteractionStore = useWorldInteractionStore();
  const { register: registerInteraction } = worldInteractionStore;
  const worldRecordsStore = useWorldRecordsStore();
  const worldScreenStore = useWorldScreenStore();
  const worldSessionStore = useWorldSessionStore();
  const worldTablesStore = useWorldTablesStore();
  const { getWorldNow, onWorldReady } = worldSessionStore;
  const blacksmithPlace = shallowRef<SceneGroupPlace | undefined>();
  const forgeAmount = ref(1);
  const forgeNow = shallowRef(Temporal.Now.instant());
  const forgeProgress = shallowRef<ForgeProgress>(createForgeProgress(Temporal.Now.instant()));
  const forgeRecipeId = ref(FIRST_FORGE_RECIPE_ID);
  const forgeRecipes = computed(() => worldRecordsStore.records.forgeRecipes ?? []);
  const forgeTab = ref<ForgeTab>(ForgeTab.Materials);
  const forgeDefinitions = computed(() =>
    computeForgeDefinitions(forgeRecipes.value, worldTablesStore.materialDataMap, worldTablesStore.nameText),
  );
  const forgeRecipeMap = computed(() => createUnlockItemMap(forgeRecipes.value));
  const forgeWeapons = computed(() =>
    computeForgeWeapons(forgeRecipes.value, worldTablesStore.statTables.weaponDataMap, worldTablesStore.nameText),
  );
  const setForgeNow = (nextNow: Temporal.Instant) => {
    forgeNow.value = nextNow;
  };
  // The forge's clock is read again each interval while the forge screen is open, so its queues' time left moves. It
  // Runs from the session's start to its stop
  const forgeClock = useIntervalFn(
    () => {
      if (worldScreenStore.screenKind === ScreenKind.Forge) setForgeNow(getWorldNow());
    },
    FORGE_CLOCK_INTERVAL_MS,
    { immediate: false },
  );
  const start = (saved: Pick<GenshinSaveState, "forgeLearnedRecipeIds">) => {
    // The blacksmith's place is a prompt of the use kind, which opens the forge, after the fishing point and ahead of
    // The use kind's general case
    registerInteraction({
      kind: InteractionKind.Use,
      matches: ({ id }) => id === FORGE_INTERACTABLE_ID,
      order: InteractionDispatchOrder.UseForge,
      run: () => {
        setForgeNow(getWorldNow());
        worldScreenStore.screenKind = ScreenKind.Forge;
      },
    });
    forgeNow.value = getWorldNow();
    forgeProgress.value = { ...createForgeProgress(getWorldNow()), learnedRecipeIds: saved.forgeLearnedRecipeIds };
    forgeClock.resume();
    onWorldReady(() => {
      getSynchronizedFunction(() =>
        getResultAsync(() => readMondstadtBlacksmithPlace(worldTablesStore.gameDataBaseUrl)).match(
          (place) => {
            blacksmithPlace.value = place;
          },
          (error) => {
            console.error(error);
          },
        ),
      )();
    });
  };
  const stop = () => {
    forgeClock.pause();
    blacksmithPlace.value = undefined;
    forgeAmount.value = 1;
    forgeProgress.value = createForgeProgress(Temporal.Now.instant());
    forgeRecipeId.value = FIRST_FORGE_RECIPE_ID;
    forgeTab.value = ForgeTab.Materials;
  };
  // The recipes learned from a diagram, which the save holds once one is learned
  const toSave = (): Partial<Pick<GenshinSave, "forging">> => {
    const { learnedRecipeIds } = forgeProgress.value;
    return learnedRecipeIds.length > 0 ? { forging: { learnedRecipeIds } } : {};
  };

  register(toSave);
  return {
    blacksmithPlace,
    forgeAmount,
    forgeDefinitions,
    forgeNow,
    forgeProgress,
    forgeRecipeId,
    forgeRecipeMap,
    forgeRecipes,
    forgeTab,
    forgeWeapons,
    setForgeNow,
    start,
    stop,
  };
});
