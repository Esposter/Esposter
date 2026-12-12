import type { GenshinSave } from "#src/models/save/GenshinSave";

import { toComposableGenshinSave } from "#src/services/save/toComposableGenshinSave";
import { useWorldCookingStore } from "#src/store/economy/cooking";
import { useWorldCraftingStore } from "#src/store/economy/crafting";
import { useWorldForgeStore } from "#src/store/economy/forge";
import { useWorldMailStore } from "#src/store/economy/mail";
import { useWorldShopStore } from "#src/store/economy/shop";
import { useWorldWishStore } from "#src/store/economy/wish";
import { useWorldTrialsStore } from "#src/store/encounters/trials";
import { useWorldChestsStore } from "#src/store/gathering/chests";
import { useWorldAchievementsStore } from "#src/store/progression/achievements";
import { useWorldAdventureRankStore } from "#src/store/progression/adventureRank";
import { useWorldArchiveStore } from "#src/store/progression/archive";
import { useWorldQuestsStore } from "#src/store/progression/quests";
import { useWorldReputationStore } from "#src/store/progression/reputation";
import { useWorldSaveStore } from "#src/store/session/save";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldMapStore } from "#src/store/world/map";
import { useWorldPuzzlesStore } from "#src/store/world/puzzles";
import { useWorldStatuesStore } from "#src/store/world/statues";
import { computed, watch } from "vue";

// The systems as the save holds them, emitted on every change at once, so a grant's emit after its change carries it.
// Each store contributes the slice it owns, and the slices the composables hold come through getSaveState. Read through
// Getters, so it is made last, once every system it reads exists
export const useWorldSaveSync = ({
  emitSave,
  getSaveState,
}: {
  emitSave: (save: GenshinSave) => void;
  getSaveState: () => Parameters<typeof toComposableGenshinSave>[0];
}) => {
  const worldSaveStore = useWorldSaveStore();
  const { toSave: toRegisteredSave } = worldSaveStore;
  const worldAchievementsStore = useWorldAchievementsStore();
  const { toSave: toAchievementsSave } = worldAchievementsStore;
  const worldAdventureRankStore = useWorldAdventureRankStore();
  const { toSave: toAdventureRankSave } = worldAdventureRankStore;
  const worldArchiveStore = useWorldArchiveStore();
  const { toSave: toArchiveSave } = worldArchiveStore;
  const worldChestsStore = useWorldChestsStore();
  const { toSave: toChestsSave } = worldChestsStore;
  const worldCookingStore = useWorldCookingStore();
  const { toSave: toCookingSave } = worldCookingStore;
  const worldCraftingStore = useWorldCraftingStore();
  const { toSave: toCraftingSave } = worldCraftingStore;
  const worldForgeStore = useWorldForgeStore();
  const { toSave: toForgeSave } = worldForgeStore;
  const worldMailStore = useWorldMailStore();
  const { toSave: toMailSave } = worldMailStore;
  const worldMapStore = useWorldMapStore();
  const { toSave: toMapSave } = worldMapStore;
  const worldPuzzlesStore = useWorldPuzzlesStore();
  const { toSave: toPuzzlesSave } = worldPuzzlesStore;
  const worldQuestsStore = useWorldQuestsStore();
  const { toSave: toQuestsSave } = worldQuestsStore;
  const worldReputationStore = useWorldReputationStore();
  const { toSave: toReputationSave } = worldReputationStore;
  const worldSessionStore = useWorldSessionStore();
  const { toSave: toSessionSave } = worldSessionStore;
  const worldShopStore = useWorldShopStore();
  const { toSave: toShopSave } = worldShopStore;
  const worldStatuesStore = useWorldStatuesStore();
  const { toSave: toStatuesSave } = worldStatuesStore;
  const worldTrialsStore = useWorldTrialsStore();
  const { toSave: toTrialsSave } = worldTrialsStore;
  const worldWishStore = useWorldWishStore();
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
};
