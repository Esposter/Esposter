import type { GenshinSave } from "#src/models/save/GenshinSave";

import { toComposableGenshinSave } from "#src/services/save/toComposableGenshinSave";
import { useWorldCookingStore } from "#src/store/economy/cooking";
import { useWorldCraftingStore } from "#src/store/economy/crafting";
import { useWorldForgeStore } from "#src/store/economy/forge";
import { useWorldMailStore } from "#src/store/economy/mail";
import { useWorldShopStore } from "#src/store/economy/shop";
import { useWorldWishStore } from "#src/store/economy/wish";
import { useWorldCampsStore } from "#src/store/encounters/camps";
import { useWorldDefeatsStore } from "#src/store/encounters/defeats";
import { useWorldDomainsStore } from "#src/store/encounters/domains";
import { useWorldTrialsStore } from "#src/store/encounters/trials";
import { useWorldChestsStore } from "#src/store/gathering/chests";
import { useWorldAchievementsStore } from "#src/store/progression/achievements";
import { useWorldAdventureRankStore } from "#src/store/progression/adventureRank";
import { useWorldArchiveStore } from "#src/store/progression/archive";
import { useWorldHomeStore } from "#src/store/progression/home";
import { useWorldOfferingsStore } from "#src/store/progression/offerings";
import { useWorldProfileStore } from "#src/store/progression/profile";
import { useWorldQuestsStore } from "#src/store/progression/quests";
import { useWorldReputationStore } from "#src/store/progression/reputation";
import { useWorldSaveStore } from "#src/store/session/save";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldMapStore } from "#src/store/world/map";
import { useWorldPuzzlesStore } from "#src/store/world/puzzles";
import { useWorldStatuesStore } from "#src/store/world/statues";
import { storeToRefs } from "pinia";
import { computed, watch } from "vue";

// The systems as the save holds them, emitted on every change at once, so a grant's emit after its change carries it.
// Each store contributes the slice it owns, and the slices the composables hold come through getSaveState. Read through
// Getters, so it is made last, once every system it reads exists
// A change to a grant source is a grant the host saves: the changes made in one tick are one grant, so a pickup is one
// Save, a Wish is one save with its spend and its pity, and an achievement's progress is saved with the Primogems it paid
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
  const { toSave: toAchievementsSave } = worldAchievementsStore;
  const worldAdventureRankStore = useWorldAdventureRankStore();
  const { toSave: toAdventureRankSave } = worldAdventureRankStore;
  const worldArchiveStore = useWorldArchiveStore();
  const { archiveKillsMap, archiveProgressMap } = storeToRefs(worldArchiveStore);
  const { toSave: toArchiveSave } = worldArchiveStore;
  const worldCampsStore = useWorldCampsStore();
  const { clearedCamps } = storeToRefs(worldCampsStore);
  const worldChestsStore = useWorldChestsStore();
  const { openedChestIds } = storeToRefs(worldChestsStore);
  const { toSave: toChestsSave } = worldChestsStore;
  const worldCookingStore = useWorldCookingStore();
  const { cookingProgress, processingJobs } = storeToRefs(worldCookingStore);
  const { toSave: toCookingSave } = worldCookingStore;
  const worldCraftingStore = useWorldCraftingStore();
  const { craftedCountMap, craftingProgress } = storeToRefs(worldCraftingStore);
  const { toSave: toCraftingSave } = worldCraftingStore;
  const worldDefeatsStore = useWorldDefeatsStore();
  const { bossDefeatMap, enemyRespawnMap } = storeToRefs(worldDefeatsStore);
  const worldDomainsStore = useWorldDomainsStore();
  const { clearedDomainIds } = storeToRefs(worldDomainsStore);
  const worldForgeStore = useWorldForgeStore();
  const { forgeProgress } = storeToRefs(worldForgeStore);
  const { toSave: toForgeSave } = worldForgeStore;
  const worldHomeStore = useWorldHomeStore();
  const { homeProgress } = storeToRefs(worldHomeStore);
  const worldMailStore = useWorldMailStore();
  const { toSave: toMailSave } = worldMailStore;
  const worldMapStore = useWorldMapStore();
  const { toSave: toMapSave } = worldMapStore;
  const worldOfferingsStore = useWorldOfferingsStore();
  const { offeringProgressMap } = storeToRefs(worldOfferingsStore);
  const worldProfileStore = useWorldProfileStore();
  const { travelerBirthday } = storeToRefs(worldProfileStore);
  const worldPuzzlesStore = useWorldPuzzlesStore();
  const { toSave: toPuzzlesSave } = worldPuzzlesStore;
  const worldQuestsStore = useWorldQuestsStore();
  const { toSave: toQuestsSave } = worldQuestsStore;
  const worldReputationStore = useWorldReputationStore();
  const { toSave: toReputationSave } = worldReputationStore;
  const worldSessionStore = useWorldSessionStore();
  const { inventory, wallet } = storeToRefs(worldSessionStore);
  const { toSave: toSessionSave } = worldSessionStore;
  const worldShopStore = useWorldShopStore();
  const { toSave: toShopSave } = worldShopStore;
  const worldStatuesStore = useWorldStatuesStore();
  const { foundOculusIds, regionStatueProgressMap } = storeToRefs(worldStatuesStore);
  const { toSave: toStatuesSave } = worldStatuesStore;
  const worldTrialsStore = useWorldTrialsStore();
  const { toSave: toTrialsSave } = worldTrialsStore;
  const worldWishStore = useWorldWishStore();
  const { wishPityMap } = storeToRefs(worldWishStore);
  const { toSave: toWishSave } = worldWishStore;
  const gameSave = computed(() => ({
    ...toRegisteredSave(),
    ...toAchievementsSave(),
    ...toAdventureRankSave(),
    ...toArchiveSave(),
    ...toChestsSave(),
    ...toCookingSave(),
    ...toCraftingSave(),
    ...toForgeSave(),
    ...toMailSave(),
    ...toMapSave(),
    ...toPuzzlesSave(),
    ...toQuestsSave(),
    ...toReputationSave(),
    ...toSessionSave(),
    ...toShopSave(),
    ...toStatuesSave(),
    ...toTrialsSave(),
    ...toWishSave(),
    ...toComposableGenshinSave(getSaveState()),
  }));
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
      () => forgeProgress.value.learnedRecipeIds,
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
