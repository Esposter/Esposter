import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { GenshinSaveState } from "#src/models/save/GenshinSaveState";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { useWorldSaveSync } from "#src/composables/useWorldSaveSync";
import { SeelieState } from "#src/models/puzzle/SeelieState";
import { flushReads } from "#src/services/shared/flushReads.test";
import { useWorldCookingStore } from "#src/store/economy/cooking";
import { useWorldCraftingStore } from "#src/store/economy/crafting";
import { useWorldForgeStore } from "#src/store/economy/forge";
import { useWorldMailStore } from "#src/store/economy/mail";
import { useWorldShopStore } from "#src/store/economy/shop";
import { useWorldWishStore } from "#src/store/economy/wish";
import { useWorldCampsStore } from "#src/store/encounters/camps";
import { startTestWorldCombat } from "#src/store/encounters/combat.fixture";
import { useWorldDefeatsStore } from "#src/store/encounters/defeats";
import { useWorldDomainsStore } from "#src/store/encounters/domains";
import { useWorldTrialsStore } from "#src/store/encounters/trials";
import { useWorldChestsStore } from "#src/store/gathering/chests";
import { useWorldAchievementsStore } from "#src/store/progression/achievements";
import { useWorldAdventureRankStore } from "#src/store/progression/adventureRank";
import { useWorldArchiveStore } from "#src/store/progression/archive";
import { useWorldExpeditionStore } from "#src/store/progression/expedition";
import { useWorldHomeStore } from "#src/store/progression/home";
import { useWorldOfferingsStore } from "#src/store/progression/offerings";
import { useWorldProfileStore } from "#src/store/progression/profile";
import { useWorldQuestsStore } from "#src/store/progression/quests";
import { useWorldReputationStore } from "#src/store/progression/reputation";
import { useWorldTipsStore } from "#src/store/progression/tips";
import { useWorldMapStore } from "#src/store/world/map";
import { useWorldPuzzlesStore } from "#src/store/world/puzzles";
import { useWorldStatuesStore } from "#src/store/world/statues";
import { Object3D } from "three";
import { assert, vi } from "vitest";
import { effectScope } from "vue";

// The save a session writes back once its stores hold the save read: each store starts over its own part of it, and the
// Sync collects what they hold. The save it emits last, once the stores' reads have landed, is the round trip, so every
// Field a store holds comes back as it was read, or as the read it waited on moves it on
export const roundTripGenshinSave = async (savedState: GenshinSaveState): Promise<GenshinSave> => {
  const levels = [{ exp: 1000, level: 1, rewardItems: [] }];
  startTestWorldCombat({
    savedBag: { inventory: savedState.inventory, wallet: savedState.wallet },
    session: {
      adventureRankTables: {
        levels,
        locks: [{ rankCap: 1, unlockMainQuestId: "", unlockPlayerLevel: 0, worldLevel: 1 }],
        worldLevelRows: [],
      },
      // A Seelie settles where the save names it, so each settled id stands for one Seelie
      seelies: Array.from(savedState.settledSeelieIds, (id) => ({
        court: { x: 0, z: 0 },
        id,
        progress: 0,
        start: { x: 0, z: 0 },
        state: SeelieState.Resting,
        unfollowedSeconds: 0,
      })),
    },
  });
  const emitSave = vi.fn<(save: GenshinSave) => void>();
  const scope = effectScope();
  scope.run(() => {
    useWorldSaveSync({ emitGrant: vi.fn<() => void>(), emitSave, getSaveState: () => savedState });
  });
  const worldCampsStore = useWorldCampsStore();
  const { start: startCamps } = worldCampsStore;
  startCamps(savedState.clearedCamps);
  const worldDefeatsStore = useWorldDefeatsStore();
  const { start: startDefeats } = worldDefeatsStore;
  startDefeats(savedState);
  const worldDomainsStore = useWorldDomainsStore();
  const { start: startDomains } = worldDomainsStore;
  startDomains(savedState);
  const worldHomeStore = useWorldHomeStore();
  const { start: startHome } = worldHomeStore;
  startHome(savedState);
  const worldOfferingsStore = useWorldOfferingsStore();
  const { start: startOfferings } = worldOfferingsStore;
  startOfferings(savedState);
  const worldProfileStore = useWorldProfileStore();
  const { start: startProfile } = worldProfileStore;
  startProfile(savedState);
  const worldTipsStore = useWorldTipsStore();
  const { start: startTips } = worldTipsStore;
  startTips(savedState);
  const worldAchievementsStore = useWorldAchievementsStore();
  const { start: startAchievements } = worldAchievementsStore;
  startAchievements(savedState.achievementProgressMap);
  const worldArchiveStore = useWorldArchiveStore();
  const { start: startArchive } = worldArchiveStore;
  startArchive({ archiveKillsMap: savedState.archiveKillsMap, archiveProgressMap: savedState.archiveProgressMap });
  const worldChestsStore = useWorldChestsStore();
  const { start: startChests } = worldChestsStore;
  startChests({ getRegionChestMap: () => undefined, openedChestIds: savedState.openedChestIds, random: () => 0 });
  const worldCookingStore = useWorldCookingStore();
  const { start: startCooking } = worldCookingStore;
  startCooking({ cookingProgress: savedState.cookingProgress, processingJobs: savedState.processingJobs });
  const worldCraftingStore = useWorldCraftingStore();
  const { start: startCrafting } = worldCraftingStore;
  startCrafting(savedState);
  const worldExpeditionStore = useWorldExpeditionStore();
  const { start: startExpeditions } = worldExpeditionStore;
  startExpeditions(savedState);
  const worldForgeStore = useWorldForgeStore();
  const { start: startForge } = worldForgeStore;
  startForge(savedState);
  const worldWishStore = useWorldWishStore();
  const { start: startWish } = worldWishStore;
  startWish(savedState);
  const worldAdventureRankStore = useWorldAdventureRankStore();
  const { start: startAdventureRank } = worldAdventureRankStore;
  startAdventureRank({
    adventureExp: savedState.adventureExp,
    adventureRankRewardsClaimed: savedState.adventureRankRewardsClaimed,
    worldLevelAdjustment: savedState.worldLevelAdjustment,
  });
  const worldReputationStore = useWorldReputationStore();
  const { start: startReputation } = worldReputationStore;
  startReputation({
    bountyClaimedAts: savedState.reputationBountyClaimedAts,
    bountyHunt: savedState.reputationBountyHunt,
    reputation: savedState.reputation,
    requestClaimedAts: savedState.reputationRequestClaimedAts,
  });
  const worldQuestsStore = useWorldQuestsStore();
  const { start: startQuests } = worldQuestsStore;
  startQuests(savedState.quests);
  const worldShopStore = useWorldShopStore();
  const { start: startShop } = worldShopStore;
  startShop(savedState.shopPurchases);
  const worldMailStore = useWorldMailStore();
  const { start: startMail } = worldMailStore;
  startMail(savedState);
  const worldMapStore = useWorldMapStore();
  const { start: startMap } = worldMapStore;
  startMap(GAME_DATA_LOCAL_BASE_URL, savedState.unlockedLandmarkIds, { position: { x: 0, z: 0 } }, savedState.mapPins);
  const worldPuzzlesStore = useWorldPuzzlesStore();
  const { start: startPuzzles } = worldPuzzlesStore;
  startPuzzles({
    getCharacterPosition: () => ({ x: 0, z: 0 }),
    savedSettledSeelieIds: savedState.settledSeelieIds,
    savedSolvedPuzzleIds: savedState.solvedPuzzleIds,
  });
  const worldStatuesStore = useWorldStatuesStore();
  const { start: startStatues } = worldStatuesStore;
  startStatues({
    characterBody: { position: { x: 0, z: 0 } },
    foundOculusIds: savedState.foundOculusIds,
    getMapCamera: () => ({ facing: 0, x: 0, yaw: 0, z: 0 }),
    getRegionOculusMap: () => undefined,
    regionStatueProgressMap: savedState.regionStatueProgressMap,
  });
  const worldTrialsStore = useWorldTrialsStore();
  const { start: startTrials } = worldTrialsStore;
  startTrials({ characterBody: new Object3D(), claimedStageIds: savedState.characterTrialClaimedStageIds });
  // The reads the stores began are part of the visit, so the save is the one held once they have landed
  await flushReads();
  scope.stop();
  assert.exists(emitSave.mock.lastCall);
  const [save] = emitSave.mock.lastCall;
  return save;
};
