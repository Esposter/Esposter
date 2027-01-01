import type { GenshinSave } from "#src/models/save/GenshinSave";

import { toComposableGenshinSave } from "#src/services/save/toComposableGenshinSave";
import { useWorldCookingStore } from "#src/store/economy/cooking";
import { useWorldCraftingStore } from "#src/store/economy/crafting";
import { useWorldForgeStore } from "#src/store/economy/forge";
import { useWorldWishStore } from "#src/store/economy/wish";
import { useWorldCampsStore } from "#src/store/encounters/camps";
import { useWorldDefeatsStore } from "#src/store/encounters/defeats";
import { useWorldDomainsStore } from "#src/store/encounters/domains";
import { useWorldChestsStore } from "#src/store/gathering/chests";
import { useWorldAchievementsStore } from "#src/store/progression/achievements";
import { useWorldArchiveStore } from "#src/store/progression/archive";
import { useWorldExpeditionStore } from "#src/store/progression/expedition";
import { useWorldHomeStore } from "#src/store/progression/home";
import { useWorldOfferingsStore } from "#src/store/progression/offerings";
import { useWorldProfileStore } from "#src/store/progression/profile";
import { useWorldSaveStore } from "#src/store/session/save";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldStatuesStore } from "#src/store/world/statues";
import { storeToRefs } from "pinia";
import { computed, watch } from "vue";

// The save as the stores register it, emitted on every change at once, so a grant's emit after its change carries it.
// The slices the composables hold come through getSaveState, read through getters, so it is made last, once every
// System it reads exists
// A change to a grant source is a grant the host saves: the changes made in one tick are one grant, so a pickup is one
// Save, a Wish is one save with its spend and its pity, and an achievement's progress is saved with the Primogems paid
export const useWorldSaveSync = ({
  emitGrant,
  emitSave,
  getSaveState,
}: {
  emitGrant: () => void;
  emitSave: (save: GenshinSave) => void;
  getSaveState: () => Parameters<typeof toComposableGenshinSave>[0];
}) => {
  const worldSaveStore = useWorldSaveStore();
  const { toSave: toRegisteredSave } = worldSaveStore;
  const worldAchievementsStore = useWorldAchievementsStore();
  const { achievementProgressMap } = storeToRefs(worldAchievementsStore);
  const worldArchiveStore = useWorldArchiveStore();
  const { archiveKillsMap, archiveProgressMap } = storeToRefs(worldArchiveStore);
  const worldCampsStore = useWorldCampsStore();
  const { clearedCamps } = storeToRefs(worldCampsStore);
  const worldChestsStore = useWorldChestsStore();
  const { openedChestIds } = storeToRefs(worldChestsStore);
  const worldCookingStore = useWorldCookingStore();
  const { cookingProgress, processingJobs } = storeToRefs(worldCookingStore);
  const worldCraftingStore = useWorldCraftingStore();
  const { craftedCountMap, craftingProgress } = storeToRefs(worldCraftingStore);
  const worldDefeatsStore = useWorldDefeatsStore();
  const { bossDefeatMap, enemyRespawnMap } = storeToRefs(worldDefeatsStore);
  const worldDomainsStore = useWorldDomainsStore();
  const { clearedDomainIds } = storeToRefs(worldDomainsStore);
  const worldExpeditionStore = useWorldExpeditionStore();
  const { expeditions } = storeToRefs(worldExpeditionStore);
  const worldForgeStore = useWorldForgeStore();
  const { forgeProgress } = storeToRefs(worldForgeStore);
  const worldHomeStore = useWorldHomeStore();
  const { homeProgress } = storeToRefs(worldHomeStore);
  const worldOfferingsStore = useWorldOfferingsStore();
  const { offeringProgressMap } = storeToRefs(worldOfferingsStore);
  const worldProfileStore = useWorldProfileStore();
  const { travelerBirthday } = storeToRefs(worldProfileStore);
  const worldSessionStore = useWorldSessionStore();
  const { inventory, wallet } = storeToRefs(worldSessionStore);
  const worldStatuesStore = useWorldStatuesStore();
  const { foundOculusIds, regionStatueProgressMap } = storeToRefs(worldStatuesStore);
  const worldWishStore = useWorldWishStore();
  const { wishPityMap } = storeToRefs(worldWishStore);
  const gameSave = computed(() => ({ ...toRegisteredSave(), ...toComposableGenshinSave(getSaveState()) }));
  watch(
    gameSave,
    (newGameSave) => {
      emitSave(newGameSave);
    },
    { flush: "sync" },
  );
  watch(
    [
      inventory,
      wallet,
      wishPityMap,
      achievementProgressMap,
      archiveKillsMap,
      archiveProgressMap,
      bossDefeatMap,
      clearedCamps,
      clearedDomainIds,
      cookingProgress,
      craftedCountMap,
      craftingProgress,
      enemyRespawnMap,
      expeditions,
      forgeProgress,
      foundOculusIds,
      offeringProgressMap,
      homeProgress,
      openedChestIds,
      processingJobs,
      regionStatueProgressMap,
      travelerBirthday,
    ],
    () => {
      emitGrant();
    },
    { flush: "pre" },
  );
};
