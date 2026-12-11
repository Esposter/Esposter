import type { GenshinSave } from "#src/models/save/GenshinSave";

import { toComposableGenshinSave } from "#src/services/save/toComposableGenshinSave";
import { useWorldAchievementsStore } from "#src/store/achievements";
import { useWorldAdventureRankStore } from "#src/store/adventureRank";
import { useWorldArchiveStore } from "#src/store/archive";
import { useWorldChestsStore } from "#src/store/chests";
import { useWorldCookingStore } from "#src/store/cooking";
import { useWorldCraftingStore } from "#src/store/crafting";
import { useWorldForgeStore } from "#src/store/forge";
import { useWorldMailStore } from "#src/store/mail";
import { useWorldMapStore } from "#src/store/map";
import { useWorldPuzzlesStore } from "#src/store/puzzles";
import { useWorldQuestsStore } from "#src/store/quests";
import { useWorldReputationStore } from "#src/store/reputation";
import { useWorldSessionStore } from "#src/store/session";
import { useWorldShopStore } from "#src/store/shop";
import { useWorldStatuesStore } from "#src/store/statues";
import { useWorldTrialsStore } from "#src/store/trials";
import { useWorldWishStore } from "#src/store/wish";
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
