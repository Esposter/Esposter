<script setup lang="ts">
import type WorldCharacter from "#src/components/World/Character/Index.vue";
import type WorldWindrise from "#src/components/World/Windrise/Index.vue";
import type { OutcropPlacement } from "#src/models/leyLine/OutcropPlacement";
import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { WorldCanvasInstance } from "#src/models/world/WorldCanvasInstance";
import type { WorldScreenProps } from "#src/models/world/WorldScreenProps";
import type { WorldTables } from "#src/models/world/WorldTables";

import CharacterScene from "#src/components/Character/Scene/Index.vue";
import CharacterScreen from "#src/components/Character/Screen/Index.vue";
import CharacterTerms from "#src/components/Character/Terms/Index.vue";
import DialogueTalk from "#src/components/Dialogue/Talk/Index.vue";
import DomainScreen from "#src/components/Domain/Screen/Index.vue";
import ExpeditionLoader from "#src/components/Expedition/Loader/Index.vue";
import FishingScreen from "#src/components/Fishing/Screen/Index.vue";
import GameOverScreen from "#src/components/GameOver/Index.vue";
import HandbookScreen from "#src/components/Handbook/Screen/Index.vue";
import HudNavigation from "#src/components/Hud/Navigation/Index.vue";
import HudScreen from "#src/components/Hud/Screen/Index.vue";
import HudShortcutWheel from "#src/components/Hud/ShortcutWheel/Index.vue";
import OfferChoice from "#src/components/Interaction/OfferChoice/Index.vue";
import InventoryScreen from "#src/components/Inventory/Screen/Index.vue";
import MapOverlay from "#src/components/Map/Overlay/Index.vue";
import MenuScreen from "#src/components/Menu/Screen/Index.vue";
import MenuSettings from "#src/components/Menu/Settings/Index.vue";
import MenuTime from "#src/components/Menu/Time/Index.vue";
import QuestScreen from "#src/components/Quest/Screen/Index.vue";
import SpiralAbyssBenediction from "#src/components/SpiralAbyss/Benediction/Index.vue";
import SpiralAbyssEntryScreen from "#src/components/SpiralAbyss/Entry/Index.vue";
import WorldEffects from "#src/components/World/Effects/Index.vue";
import WorldEnemyNameTags from "#src/components/World/EnemyNameTags/Index.vue";
import WorldMail from "#src/components/World/Mail/Index.vue";
import WorldSessionAchievement from "#src/components/World/Session/Achievement/Index.vue";
import WorldSessionArchive from "#src/components/World/Session/Archive/Index.vue";
import WorldSessionCanvas from "#src/components/World/Session/Canvas/Index.vue";
import WorldSessionCooking from "#src/components/World/Session/Cooking/Index.vue";
import WorldSessionCrafting from "#src/components/World/Session/Crafting/Index.vue";
import WorldSessionForge from "#src/components/World/Session/Forge/Index.vue";
import WorldSessionParty from "#src/components/World/Session/Party/Index.vue";
import WorldSessionReputation from "#src/components/World/Session/Reputation/Index.vue";
import WorldSessionShopBargains from "#src/components/World/Session/Shop/Bargains/Index.vue";
import WorldSessionShop from "#src/components/World/Session/Shop/Index.vue";
import WorldSessionStatue from "#src/components/World/Session/Statue/Index.vue";
import WorldSessionWish from "#src/components/World/Session/Wish/Index.vue";
import TipPopup from "#src/components/World/Tip/Index.vue";
import { useMenuNavigation } from "#src/composables/useMenuNavigation";
import { useMiningOutcrops } from "#src/composables/useMiningOutcrops";
import { useStoredGenshinSettings } from "#src/composables/useStoredGenshinSettings";
import { useWorldBagUse } from "#src/composables/useWorldBagUse";
import { useWorldCamera } from "#src/composables/useWorldCamera";
import { useWorldCardGame } from "#src/composables/useWorldCardGame";
import { useWorldClock } from "#src/composables/useWorldClock";
import { useWorldCombat } from "#src/composables/useWorldCombat";
import { useWorldCommissionClaims } from "#src/composables/useWorldCommissionClaims";
import { useWorldCommissions } from "#src/composables/useWorldCommissions";
import { useWorldDevHandles } from "#src/composables/useWorldDevHandles";
import { useWorldDishes } from "#src/composables/useWorldDishes";
import { useWorldDoings } from "#src/composables/useWorldDoings";
import { useWorldDomains } from "#src/composables/useWorldDomains";
import { useWorldElementalSight } from "#src/composables/useWorldElementalSight";
import { useWorldExpeditionRoster } from "#src/composables/useWorldExpeditionRoster";
import { useWorldExploration } from "#src/composables/useWorldExploration";
import { useWorldGadgets } from "#src/composables/useWorldGadgets";
import { useWorldHomeRealm } from "#src/composables/useWorldHomeRealm";
import { useWorldHudFrame } from "#src/composables/useWorldHudFrame";
import { useWorldHudVisibility } from "#src/composables/useWorldHudVisibility";
import { useWorldInteractables } from "#src/composables/useWorldInteractables";
import { useWorldOfferings } from "#src/composables/useWorldOfferings";
import { useWorldOutcrops } from "#src/composables/useWorldOutcrops";
import { useWorldPointedLandmark } from "#src/composables/useWorldPointedLandmark";
import { useWorldProfileNamecards } from "#src/composables/useWorldProfileNamecards";
import { useWorldQuestRewards } from "#src/composables/useWorldQuestRewards";
import { useWorldQuestTargets } from "#src/composables/useWorldQuestTargets";
import { useWorldSave } from "#src/composables/useWorldSave";
import { useWorldSaveSync } from "#src/composables/useWorldSaveSync";
import { useWorldScreenBehaviour } from "#src/composables/useWorldScreenBehaviour";
import { useWorldShortcutWheel } from "#src/composables/useWorldShortcutWheel";
import { useWorldShrines } from "#src/composables/useWorldShrines";
import { useWorldTalks } from "#src/composables/useWorldTalks";
import { useWorldTeleportPlacement } from "#src/composables/useWorldTeleportPlacement";
import { useWorldTips } from "#src/composables/useWorldTips";
import { useWorldTrounceBlossoms } from "#src/composables/useWorldTrounceBlossoms";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { PartyDownClaimOrder } from "#src/models/world/PartyDownClaimOrder";
import { createWindowInputTarget } from "#src/services/input/createWindowInputTarget";
import { getBagWeaponDetails } from "#src/services/inventory/getBagWeaponDetails";
import { computeJumpPose } from "#src/services/map/computeJumpPose";
import { TELEPORT_FADE_IN_DURATION, TELEPORT_FADE_OUT_DURATION } from "#src/services/map/constants";
import { findAreaAt } from "#src/services/map/findAreaAt";
import { findNearestTeleportWaypoint } from "#src/services/map/findNearestTeleportWaypoint";
import { findRegionIdAt } from "#src/services/map/findRegionIdAt";
import { GENSHIN_SETTINGS_DEFAULTS } from "#src/services/menu/constants";
import { EMPTY_GENSHIN_SAVE } from "#src/services/save/constants";
import { readGenshinSave } from "#src/services/save/readGenshinSave";
import { SceneWitnessKey } from "#src/services/scene/SceneWitnessKey";
import { createUnlockItemMap } from "#src/services/shared/createUnlockItemMap";
import { getTeamAntiColdRatio } from "#src/services/sheerCold/getTeamAntiColdRatio";
import { ABYSS_ENTRANCE_POSITION } from "#src/services/spiralAbyss/constants";
import { useWorldCookingStore } from "#src/store/economy/cooking";
import { useWorldCraftingStore } from "#src/store/economy/crafting";
import { useWorldForgeStore } from "#src/store/economy/forge";
import { useWorldMailStore } from "#src/store/economy/mail";
import { useWorldShopStore } from "#src/store/economy/shop";
import { useWorldWishStore } from "#src/store/economy/wish";
import { useWorldCampsStore } from "#src/store/encounters/camps";
import { useWorldDefeatsStore } from "#src/store/encounters/defeats";
import { useWorldDomainsStore } from "#src/store/encounters/domains";
import { useWorldFishingStore } from "#src/store/encounters/fishing";
import { useWorldSpiralAbyssStore } from "#src/store/encounters/spiralAbyss";
import { useWorldTrialsStore } from "#src/store/encounters/trials";
import { useWorldChestsStore } from "#src/store/gathering/chests";
import { useWorldPickupsStore } from "#src/store/gathering/pickups";
import { useWorldAchievementsStore } from "#src/store/progression/achievements";
import { useWorldAdventureRankStore } from "#src/store/progression/adventureRank";
import { useWorldArchiveStore } from "#src/store/progression/archive";
import { useWorldConstellationsStore } from "#src/store/progression/constellations";
import { useWorldExpeditionStore } from "#src/store/progression/expedition";
import { useWorldFriendshipStore } from "#src/store/progression/friendship";
import { useWorldHomeStore } from "#src/store/progression/home";
import { useWorldOfferingsStore } from "#src/store/progression/offerings";
import { useWorldPartyStore } from "#src/store/progression/party";
import { useWorldProfileStore } from "#src/store/progression/profile";
import { useWorldQuestsStore } from "#src/store/progression/quests";
import { useWorldReputationStore } from "#src/store/progression/reputation";
import { useWorldTipsStore } from "#src/store/progression/tips";
import { useWorldFrameStore } from "#src/store/session/frame";
import { useWorldInteractionStore } from "#src/store/session/interaction";
import { useWorldPartyDownStore } from "#src/store/session/partyDown";
import { useWorldRecordsStore } from "#src/store/session/records";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { useWorldGroundStore } from "#src/store/world/ground";
import { useWorldMapStore } from "#src/store/world/map";
import { useWorldPuzzlesStore } from "#src/store/world/puzzles";
import { useWorldRestorativePowerStore } from "#src/store/world/restorativePower";
import { useWorldStatuesStore } from "#src/store/world/statues";
import { useWorldWeatherStore } from "#src/store/world/weather";
import { useMediaQuery } from "@vueuse/core";
import { createGrassTrail, createInput, createLandmarkCollider, QualityTierSettingsMap } from "genshin-engine";
import { CharacterMenuTab, InventorySort, ItemCategory } from "genshin-interface";
import { GAME_CREAM } from "genshin-interface/constants";
import { storeToRefs } from "pinia";
import { Group, Vector3 } from "three";
import { SceneNoAreaError, useSceneOwned } from "vue-threejs-headless";

/* oxlint-disable-next-line no-restricted-imports -- exception: the parity page reaches a published scene's own parts
   with no prop for a host to see */
import { computed, defineAsyncComponent, inject, onUnmounted, shallowRef, useTemplateRef } from "vue";

interface Props extends WorldScreenProps, WorldTables {}

const {
  adventureRankTables,
  artifactMainAffixPools,
  artifactRarityDataMap,
  cameraPose,
  catalogue,
  characterIdPackReaderMap,
  characterTalentKits,
  craftingBenchPlace,
  devRegistry,
  enemyTables,
  frostbearingTreeLevels,
  frostbearingTreePlaces,
  gameDataBaseUrl,
  gameText,
  hudInterfaceRects,
  isPaused,
  itemRooms,
  language,
  loadTipTables,
  materialDataMap,
  monumentPlaces,
  nameText,
  qualityTier,
  regionCityIds,
  regionDataBaseUrl,
  reliquaryPieceEntryMap,
  reliquarySets,
  resinParam,
  save,
  seelies,
  serverClockOffsetMs,
  shrineKeySources,
  shrinePlaces,
  startingCharacterIdKitMap,
  statTables,
  timeTrialPlaces,
  wildlifePlaces,
  windriseData,
} = defineProps<Props>();
// The game's tables, which every store reads by dot at its setup root, so they are filled before any store starts
const worldTablesStore = useWorldTablesStore();
const { fill: fillTables, stop: stopTables } = worldTablesStore;
fillTables({
  adventureRankTables,
  artifactMainAffixPools,
  artifactRarityDataMap,
  catalogue,
  characterIdPackReaderMap,
  characterTalentKits,
  craftingBenchPlace,
  enemyTables,
  frostbearingTreeLevels,
  frostbearingTreePlaces,
  hudInterfaceRects,
  itemRooms,
  loadTipTables,
  materialDataMap,
  monumentPlaces,
  nameText,
  regionCityIds,
  reliquaryPieceEntryMap,
  reliquarySets,
  resinParam,
  seelies,
  shrineKeySources,
  shrinePlaces,
  startingCharacterIdKitMap,
  statTables,
  timeTrialPlaces,
  wildlifePlaces,
  windriseData,
});
onUnmounted(stopTables);
// Quitting the game leaves the world, which its host does. A grant is a change to the bag, the wallet, the wish
// Counters or the achievements' progress, which the host saves once per tick, and a save is every change to what the
// World holds, which the host saves on its own cadence
const emit = defineEmits<{ grant: []; quit: []; ready: []; save: [save: GenshinSave] }>();
// The card game's session loads when a duel opens, so the world's first screen does not load the game's modules
const GcgSession = defineAsyncComponent(() => import("#src/components/Gcg/Session/Index.vue"));
// The settings the device keeps, read over the host's defaults. The world renders at the quality tier it started with,
// Since its renderer and grass take the tier at setup, so a tier chosen in Settings is kept for the next start
const settingsDefaults = { ...GENSHIN_SETTINGS_DEFAULTS, language, qualityTier };
const settings = useStoredGenshinSettings(settingsDefaults);
// Whether the Time screen's weather control restores the Inazuma storms, which the world starts with lifted. Held by
// The weather store, which the session stops as it unmounts
const worldWeatherStore = useWorldWeatherStore();
const { isStormRestored } = storeToRefs(worldWeatherStore);
const { stop: stopWeather } = worldWeatherStore;
onUnmounted(stopWeather);
const worldQualityTier = settings.value.qualityTier;
const { maxPixelRatio } = QualityTierSettingsMap[worldQualityTier];
// The canvas's pixel ratio, held as one value so the canvas keeps its prop identity across the root's renders
const canvasDpr: [number, number] = [1, maxPixelRatio];
// The world on its own canvas: the camera circling Windrise's oak, and the scene it looks at. It is ready once the
// Scene has the ground and the landmarks of its first view, which keep loading while the world is paused. A world that
// Cannot start, where neither WebGPU nor WebGL 2 is available, is ready all the same, so a host waiting on it moves on
const canvas = shallowRef<null | WorldCanvasInstance>(null);
const windrise = shallowRef<InstanceType<typeof WorldWindrise> | null>(null);
// The bends the character leaves as it walks through the grass, written by the character and read by the grass
const grassTrail = createGrassTrail();
// A witness render's tools set the camera themselves, which the controls would move off the pose they set
const witness = inject(SceneWitnessKey, null);
const isWitnessed = witness !== null;
// The keys, pointer and gamepad, read once a frame ahead of everything the frame moves, which reads the same state
const { own } = useSceneOwned();
const input = own(createInput(createWindowInputTarget(window)));
const inputState = input.readInput(0);
// The frame runs the steps the features it moves register, from the canvas's loop. It reads the keys first, and it is
// Cleared as the session unmounts, so no step outlives the features it moves
const worldFrameStore = useWorldFrameStore();
const { start: startFrame, stepFrame, stop: stopFrame } = worldFrameStore;
startFrame(input);
onUnmounted(stopFrame);
const worldInteractionStore = useWorldInteractionStore();
const { stop: stopInteraction } = worldInteractionStore;
onUnmounted(stopInteraction);
// What is open over the world, one screen at a time, and what it does to the world under it
const worldScreenStore = useWorldScreenStore();
const { screenKind } = storeToRefs(worldScreenStore);
const { closeScreen, start: startScreen } = worldScreenStore;
startScreen(() => isPaused, inputState);
// The next session starts on the world, whatever screen this one ended on
onUnmounted(closeScreen);
// The systems the save holds, read once as the world is made, so the world starts where the player left it. A bag's
// Names are the game's own in the reader's language, and its weapons and materials are read from the game's tables, so
// All of them arrive first
const savedState = readGenshinSave(
  save ?? EMPTY_GENSHIN_SAVE,
  nameText,
  statTables.weaponDataMap,
  materialDataMap,
  reliquaryPieceEntryMap,
);
// The world's time: every saved timer is read against the server's clock, and a ref the computeds read
const { getWorldNow, worldNow } = useWorldClock(() => serverClockOffsetMs);
// What the systems share and none owns: the context the world starts with, the one emitter they react through, and the
// Bag and the wallet, which the session stops as it unmounts so a second session starts from nothing
const worldSessionStore = useWorldSessionStore();
const { events, markWorldReady, setInventory, setWallet, start, stop } = worldSessionStore;
const { inventory, wallet } = storeToRefs(worldSessionStore);
// The world's first frame is drawn, or cannot be drawn: the reads a first frame does not need are made from here on
const onReady = () => {
  markWorldReady();
  emit("ready");
};
// A canvas with no area draws nothing, so it is not ready: it waits for a box with area. Any other canvas error means
// The world cannot start, which is ready all the same
const onCanvasError = (error: unknown) => {
  if (!(error instanceof SceneNoAreaError)) onReady();
};
start(
  {
    artifactMainAffixPools,
    artifactRarityDataMap,
    gameDataBaseUrl,
    gameText,
    getWorldNow,
    itemRooms,
    language,
    materialDataMap,
    nameText,
    reliquaryPieceEntryMap,
    reliquarySets,
    resinParam,
    weaponDataMap: statTables.weaponDataMap,
    worldNow,
  },
  { inventory: savedState.inventory, wallet: savedState.wallet },
);
onUnmounted(stop);
// Every region's chests, each unopened one a row to open beneath its point, and opened on the key with the
// World's random. The store reads them from the scene's region chest map as each record arrives.
// They start before the save watches them, so the load is not a change the save grants
const worldChestsStore = useWorldChestsStore();
const { start: startChests, stop: stopChests } = worldChestsStore;
startChests({
  getRegionChestMap: () => windrise.value?.regionChestMap,
  openedChestIds: savedState.openedChestIds,
  random: () => kitContext.random(),
  waterLevel: windriseData.water.level,
});
onUnmounted(stopChests);
// What the character on the field is drawn on, which the controller moves and the scene places among everything in the
// World
const characterBody = new Group();
// The Archive's entries, the volumes it reads and the defeats it counts, opened by the bag, the quests and the defeats.
// They start before the save watches them, as the chests do
const worldArchiveStore = useWorldArchiveStore();
const { start: startArchive, stop: stopArchive } = worldArchiveStore;
startArchive({
  archiveKillsMap: savedState.archiveKillsMap,
  archiveProgressMap: savedState.archiveProgressMap,
  enemyKindMap: enemyTables.enemyKindMap,
});
onUnmounted(stopArchive);
// The statues' Oculi and resonances, which pay their levels as the bag's offers do, with the Oculi of the
// Region published. They start before the save watches them, as the chests do
const worldStatuesStore = useWorldStatuesStore();
const { start: startStatues, stop: stopStatues } = worldStatuesStore;
startStatues({
  characterBody,
  foundOculusIds: savedState.foundOculusIds,
  getMapCamera: () => mapCamera.value,
  regionCityIds,
  regionStatueProgressMap: savedState.regionStatueProgressMap,
});
onUnmounted(stopStatues);
// The achievements the finished steps and quests move, and their data, read as the Achievements screen opens. They
// Start before the save watches them, as the chests do
const worldAchievementsStore = useWorldAchievementsStore();
const { start: startAchievements, stop: stopAchievements } = worldAchievementsStore;
const { achievementData } = storeToRefs(worldAchievementsStore);
startAchievements(savedState.achievementProgressMap);
onUnmounted(stopAchievements);
// The cooking recipes, the processing recipes and the cooks' talents, read as the world starts, with the progress the
// Save holds. They start before the save watches them, as the chests do
const worldCookingStore = useWorldCookingStore();
const { start: startCooking, stop: stopCooking } = worldCookingStore;
// The cooking recipes and the stove's place as the world starts. A used stove opens the cooking screen on a recipe,
// Which the cooking store holds while the screen is open
const { cookingProgress, instructionRecipeMap } = storeToRefs(worldCookingStore);
startCooking({ cookingProgress: savedState.cookingProgress, processingJobs: savedState.processingJobs });
onUnmounted(stopCooking);
// The bench's crafting, which the save grants and the bench changes, started before the save watches it
const worldCraftingStore = useWorldCraftingStore();
const { craftingProgress } = storeToRefs(worldCraftingStore);
const { start: startCrafting, stop: stopCrafting } = worldCraftingStore;
startCrafting(savedState);
onUnmounted(stopCrafting);
// The Wish counters the player holds, which the save grants and the wish screen changes, started before the save
// Watches them
const worldWishStore = useWorldWishStore();
const { characterCopyCountMap } = storeToRefs(worldWishStore);
const { start: startWish, stop: stopWish } = worldWishStore;
startWish(savedState);
onUnmounted(stopWish);
const worldForgeStore = useWorldForgeStore();
const { start: startForge, stop: stopForge } = worldForgeStore;
startForge(savedState);
onUnmounted(stopForge);
// The camps the player has cleared, which the save grants and the enemies' camps clear. They start before the save
// Watches them
const worldCampsStore = useWorldCampsStore();
const { start: startCamps, stop: stopCamps } = worldCampsStore;
startCamps(savedState.clearedCamps);
onUnmounted(stopCamps);
// The defeats and respawns the save holds, which the save grants and the enemies' camps record. They start before the
// Save watches them
const worldDefeatsStore = useWorldDefeatsStore();
const { bossDefeatMap, enemyRespawnMap } = storeToRefs(worldDefeatsStore);
const {
  forgetBossDefeat,
  setBossDefeatAt,
  setEnemyRespawnAt,
  start: startDefeats,
  stop: stopDefeats,
} = worldDefeatsStore;
startDefeats(savedState);
onUnmounted(stopDefeats);
// The realm's progress the save holds, which the save grants and the realm changes. It starts before the save watches it
const worldHomeStore = useWorldHomeStore();
const { homeProgress } = storeToRefs(worldHomeStore);
const { start: startHome, stop: stopHome } = worldHomeStore;
startHome(savedState);
onUnmounted(stopHome);
// The offerings the save holds, which the save grants and the player's offerings change. They start before the save watches them
const worldOfferingsStore = useWorldOfferingsStore();
const { offeringProgressMap } = storeToRefs(worldOfferingsStore);
const { start: startOfferings, stop: stopOfferings } = worldOfferingsStore;
startOfferings(savedState);
onUnmounted(stopOfferings);
// The namecard and the Traveler's birthday the save holds, which the profile sets. They start before the save watches them
const worldProfileStore = useWorldProfileStore();
const { namecardItemId, travelerBirthday } = storeToRefs(worldProfileStore);
const { chooseTravelerBirthday, setNamecardItemId, start: startProfile, stop: stopProfile } = worldProfileStore;
startProfile(savedState);
onUnmounted(stopProfile);
const worldDomainsStore = useWorldDomainsStore();
const { start: startDomains, stop: stopDomains } = worldDomainsStore;
startDomains(savedState);
onUnmounted(stopDomains);
const { applyDestruction } = useWorldSave({ emitGrant: () => emit("grant") });
// The tips the world's save holds start as the world does, so a reload shows the queue as the save left it
const worldTipsStore = useWorldTipsStore();
const { start: startTips, stop: stopTips } = worldTipsStore;
startTips(savedState);
onUnmounted(stopTips);
// The tips the world shows, each once per save, in the order the quests that trigger them finish
const { closeTip, showingTip, tipText } = useWorldTips({ loadTipTables });
// The carried quests, read as the world starts with their words in the reader's language, and how far each has come
const worldQuestsStore = useWorldQuestsStore();
const {
  finishedMainQuestIds,
  questChapters,
  questProgressMap,
  questsInProgress,
  questTargetId,
  questTargetIds,
  questTextMap,
  trackedQuestId,
  trackerQuest,
} = storeToRefs(worldQuestsStore);
const { start: startQuests, stop: stopQuests } = worldQuestsStore;
startQuests(savedState.quests);
onUnmounted(stopQuests);
// The fishing points in reach, whether fishing is open at them, and the cast held while a point is fished
const worldFishingStore = useWorldFishingStore();
const { castView, fishingCatchAts, fishingPointPlaces, fishingProps, fishingScene, isFishingOpen } =
  storeToRefs(worldFishingStore);
const { closeFishing, start: startFishing, stop: stopFishing } = worldFishingStore;
startFishing({
  checkIsPaused: () => isPaused,
  getRegionIds: () => [...(windrise.value?.regionDataMap.keys() ?? [])],
  inputState,
  random: () => kitContext.random(),
  savedFishingCatchAts: savedState.fishingCatchAts,
});
onUnmounted(stopFishing);
// The Adventure EXP the session holds live, and the rank and the World Level the camps spawn at from it and the main
// Quests
const worldAdventureRankStore = useWorldAdventureRankStore();
const { adventureExpProgress, completedMainQuestIds, isWorldLevelAdjustable, rank, worldLevel, worldLevelAdjustment } =
  storeToRefs(worldAdventureRankStore);
const { start: startAdventureRank, stop: stopAdventureRank, toggleWorldLevel } = worldAdventureRankStore;
startAdventureRank(adventureRankTables, {
  adventureExp: savedState.adventureExp,
  adventureRankRewardsClaimed: savedState.adventureRankRewardsClaimed,
  worldLevelAdjustment: savedState.worldLevelAdjustment,
});
onUnmounted(stopAdventureRank);
// The Mondstadt Reputation the player holds, which the exploration thresholds a statue's unlock crosses raise, and the
// Bounty and the request it offers, which the Reputation screen is the store's to show
const worldReputationStore = useWorldReputationStore();
const { bountyCamps, bountyTrailEnds } = storeToRefs(worldReputationStore);
const { start: startReputation, stop: stopReputation } = worldReputationStore;
startReputation({
  bountyClaimedAts: savedState.reputationBountyClaimedAts,
  bountyHunt: savedState.reputationBountyHunt,
  reputation: savedState.reputation,
  requestClaimedAts: savedState.reputationRequestClaimedAts,
});
onUnmounted(stopReputation);
// The day's commissions, dealt again as the world opens when the day saved was dealt before the daily reset, and
// Finished by the quests in progress that finish
const {
  commissionDay,
  commissionSlice,
  encounterPointLimit,
  encounterPoints,
  handbookDayCommissions,
  isAdventureEncountersUnlocked,
  longTermEncounterPoints,
  wholeEncounterPoints,
  wholeLongTermEncounterPoints,
} = useWorldCommissions({
  savedCommissionDay: savedState.commissionDay,
  savedEncounterPoints: savedState.encounterPoints,
  savedLongTermEncounterPoints: savedState.longTermEncounterPoints,
});
// The Archive's entries, which its screen is shown once they are read
const { archiveData } = storeToRefs(worldArchiveStore);
// The screen open over the world sets what the pointer and the keys do, and the cursor Left Alt shows over it
const { screenBehaviour } = useWorldScreenBehaviour({ closeFishing, input, inputState });
// The world's root, which a menu's controls are walked within, so the pad's focus never leaves the menu over the world
const worldScreen = useTemplateRef("worldScreen");
useMenuNavigation({ inputState, root: worldScreen });
// The world's origin, owned here so the cameras read the ground through it before the floating origin shifts it
const origin = new Vector3();
// The Serenitea Pot on the open world and the realm the player goes into from it
const { homePotPoint, homeRealmVisit, placeUsedGadget, teleport } = useWorldHomeRealm({ characterBody });
// The world's one ground, which everything in the world stands on
const worldGroundStore = useWorldGroundStore();
const { getGroundHeight, start: startGround, stop: stopGround } = worldGroundStore;
const { groundHeight: getCurrentGroundHeight } = storeToRefs(worldGroundStore);
startGround({
  baseGrounds: windriseData.baseGrounds,
  getIsInHomeRealm: () => homeRealmVisit.value !== undefined,
  getLaidGrounds: () => [...(windrise.value?.regionGroundMap.values() ?? [])],
});
onUnmounted(stopGround);
// What the character's body and the camera collide with, given the landmarks as they arrive
const landmarkCollider = createLandmarkCollider();
// Elemental Sight, which its binding turns on and off where the world is open, spreading from the place it was turned
// On
const { elementalSight } = useWorldElementalSight({ characterBody, inputState });
// The mailbox, read as the world starts with the Traveler's birthday mail due and the expired mails gone, and claimed
// As the Mail screen claims them into the bag and wallet
const worldMailStore = useWorldMailStore();
const { mailData } = storeToRefs(worldMailStore);
const { start: startMail, stop: stopMail } = worldMailStore;
startMail(savedState.mails, savedState.travelerBirthday);
onUnmounted(stopMail);
// The drops and the gathering points the character picks up, taken into the bag or the wallet
const worldPickupsStore = useWorldPickupsStore();
const { bagFullHint, materialSources } = storeToRefs(worldPickupsStore);
const { start: startPickups, stop: stopPickups, strikeGatheringOres } = worldPickupsStore;
startPickups({ getRegionMaterialSourceMap: () => windrise.value?.regionMaterialSourceMap });
onUnmounted(stopPickups);
// The Elemental Monuments of Mondstadt, the Seelies, the Time Trial Challenges and the Shrines of Depths, each lit,
// Led, started or opened by the player, and each settled or solved where the save names it, with the chests they spawn
const worldPuzzlesStore = useWorldPuzzlesStore();
const { puzzleSeelies, settledSeelieIds } = storeToRefs(worldPuzzlesStore);
const { start: startPuzzles, stop: stopPuzzles, strikeWorldPuzzles } = worldPuzzlesStore;
startPuzzles({
  getCharacterPosition: () => characterBody.position,
  monumentPlaces,
  savedSettledSeelieIds: savedState.settledSeelieIds,
  savedSolvedPuzzleIds: savedState.solvedPuzzleIds,
  seelies,
  shrinePlaces,
  timeTrialPlaces,
});
onUnmounted(stopPuzzles);
// Each shut shrine is offered beneath its point while the bag holds a key of its region, and opened with that key
const { shrineInteractables } = useWorldShrines({ shrineKeySources });
const { campLockSources, openedChestIds } = storeToRefs(worldChestsStore);
// The gadget equipped to the quick-use slot, which Z uses once its cooldown group is ready
const { equippedGadget, gadgetRows, getEquippedGadgetCooldown, isQuickSwapOpen } = useWorldGadgets({
  characterBody,
  getRegionChestPlaces: (regionId) => windrise.value?.regionChestMap.get(regionId) ?? [],
  getRegionIdAt: (position) => findRegionIdAt(catalogue, position.x, position.z),
  getRegionPuzzlePlaces: (regionId) => windrise.value?.regionPuzzlePlaceMap.get(regionId) ?? [],
  inputState,
  openedChestIds,
  placeUsedGadget,
  settledSeelieIds,
});
// The Oculi not found, those near the camera and the one the body touches, with the levels the statues have reached
const { nearOculusPlaces, regionStatueProgressMap, staminaMaximum, unfoundOculusPlaces } =
  storeToRefs(worldStatuesStore);
// The offerings the loaded regions stand in the world, each offered to from its point, whose levels are read from the
// Game's table as it is offered to, and whose rewards the bag has no room for drop at the offering
const offeringLandmarks = computed(() =>
  [...(windrise.value?.regionDataMap.values() ?? [])].flatMap(({ landmarks }) =>
    landmarks.flatMap((landmark) => (landmark.kind === LandmarkKind.Offering ? [landmark] : [])),
  ),
);
const { offeringInteractables } = useWorldOfferings({ frostbearingTreePlaces, offeringLandmarks, offeringProgressMap });
// The Traveler's resonated regions, Restorative Power and auto-recover, and the element and bonuses they give it. They
// Start over the landmarks the save unlocked, and stop as the session unmounts
const worldRestorativePowerStore = useWorldRestorativePowerStore();
const { travelerBonusLines, travelerElement } = storeToRefs(worldRestorativePowerStore);
const { start: startRestorativePower, stop: stopRestorativePower } = worldRestorativePowerStore;
startRestorativePower(savedState.unlockedLandmarkIds);
onUnmounted(stopRestorativePower);
// The Spiral Abyss on the world: its entry, its chambers in the arena beside the entrance, and the bonus lines a
// Chamber's Benediction gives the whole party, which the combat reads
const worldSpiralAbyssStore = useWorldSpiralAbyssStore();
const {
  abyssBlessing,
  abyssCamps,
  abyssChoiceChamberIndex,
  abyssChoiceFloorIndex,
  abyssChoices,
  abyssFloorsOffered,
  abyssProgressMap,
  bonusLines: abyssBonusLines,
} = storeToRefs(worldSpiralAbyssStore);
const {
  chooseAbyssBenediction,
  enterAbyssChamber,
  start: startSpiralAbyss,
  stop: stopSpiralAbyss,
} = worldSpiralAbyssStore;
// The constellations each character holds and the name of its own Stella Fortuna, which the character screen and the
// Wish read
const worldConstellationsStore = useWorldConstellationsStore();
const { characterIdConstellationsMap, characterIdStellaFortunaNameTextIdMap } = storeToRefs(worldConstellationsStore);
const { start: startConstellations } = worldConstellationsStore;
startConstellations();
// The roster the player fields, which the combat and every feature that reads the team are started over
const worldPartyStore = useWorldPartyStore();
const { activeCharacterId, characterIdSkillGlyphsMap, characters } = storeToRefs(worldPartyStore);
const { party, start: startParty, stop: stopParty } = worldPartyStore;
startParty({ characterIdConstellationsMap, savedCharacters: savedState.characters, savedParty: savedState.party });
onUnmounted(stopParty);
// The combat of the party, the enemies and the kit's effects, which a defeat places drops among, and whose team's fall
// Is handed to the party-down claims
const {
  chargeParty,
  clearKitEffects,
  coldDamageParty,
  defeatEnemy,
  getMemberMaxHealth,
  hudMember,
  kitContext,
  locomotion,
  queueBossAttacks,
  respawnParty,
  reviveFallenParty,
  strikeParty,
} = useWorldCombat({
  enemyTables,
  inputState,
  onPartyRevived: () => {
    const nearestWaypoint = findNearestTeleportWaypoint(unlockedLandmarks.value, characterBody.position);
    if (nearestWaypoint) jumpTo(computeJumpPose(nearestWaypoint));
  },
  partyBonusLines: abyssBonusLines,
  staminaMaximum,
  statTables,
  travelerBonusLines,
  travelerElement,
  wildlifePlaces,
});
// The claims a team's fall is handed to, the trial's and the domain's, and the game over screen when neither takes it
const worldPartyDownStore = useWorldPartyDownStore();
const { register: registerPartyDown, stop: stopPartyDown } = worldPartyDownStore;
onUnmounted(stopPartyDown);
// The records the screens read as they open, held after: the character trials' tables among them
const worldRecordsStore = useWorldRecordsStore();
const { records } = storeToRefs(worldRecordsStore);
const { start: startRecords, stop: stopRecords } = worldRecordsStore;
startRecords(gameDataBaseUrl);
onUnmounted(stopRecords);
// The character trials: a trial takes the player's roster for its fight, and the claims its first clears make are saved
const worldTrialsStore = useWorldTrialsStore();
const { playerRoster, trials, trialSecondsRemaining } = storeToRefs(worldTrialsStore);
const { openTrial, start: startTrials, stop: stopTrials } = worldTrialsStore;
startTrials({
  characterBody,
  characterDataMap: statTables.characterDataMap,
  claimedStageIds: savedState.characterTrialClaimedStageIds,
});
onUnmounted(stopTrials);
// The rewards each quest's finish pays into the bag, the wallet, the deployed team and the rank, as it finishes
const { grantRewards } = useWorldQuestRewards({
  characterExpToNext: statTables.characterExpToNext,
  getMaxLevel: (character) =>
    statTables.characterDataMap.get(character.id)?.ascensionPhases[character.ascension]?.maxLevel ?? 0,
});
// The dishes' uses, read as the bag opens. A food the bag uses is eaten by the character on the field, through its use
const { itemIdDishUseMap } = useWorldDishes({ dishes: computed(() => records.value.dishes) });
const { blacksmithPlace, forgeProgress, forgeRecipeMap } = storeToRefs(worldForgeStore);
const worldFriendshipStore = useWorldFriendshipStore();
const { start: startFriendship, stop: stopFriendship } = worldFriendshipStore;
startFriendship();
onUnmounted(stopFriendship);
// The claims a commission makes with the points held, from the handbook's Commissions tab
const { claimCommission, claimKatheryneBonus, convertLongTermPoint, isLongTermPointConvertible } =
  useWorldCommissionClaims({ commissionDay, commissionSlice, encounterPoints, longTermEncounterPoints });
// The namecards the profile holds, which the profile's screen lists
const { profileNamecards } = useWorldProfileNamecards();
// The recipes and blueprints a diagram or an instruction opens, by the item's Id, and the progress each is learned in
const blueprintMap = computed(() => createUnlockItemMap(records.value.homeBlueprints ?? []));
const craftingRecipeMap = computed(() => createUnlockItemMap(records.value.craftingRecipes ?? []));
// The bag's weapon detail panels, read off the stat tables the weapon screen reads
const bagWeaponDetails = computed(() =>
  getBagWeaponDetails(
    inventory.value.items,
    statTables.weaponDataMap,
    statTables.weaponGrowCurveMap,
    gameText,
    nameText,
  ),
);
// Using an entry of the bag, which the bag's screen offers
const { useBagEntry } = useWorldBagUse({
  blueprintMap,
  craftingProgress,
  craftingRecipeMap,
  forgeProgress,
  forgeRecipeMap,
  getMemberMaxHealth,
  homeProgress,
  itemIdDishUseMap,
  kitContext,
});
// The residents of the regions in reach, which the talks and a keeper's screen are read from
const getResidents = () => [...(windrise.value?.regionDataMap.values() ?? [])].flatMap(({ residents }) => residents);
// The card game's EXP and the games whose one-time reward is paid, which a won week game's duel pays into
const { cardGameExp, cardGameRewardedGameIds, payCardGameReward } = useWorldCardGame({
  getResidents,
  savedCardGameExp: savedState.cardGameExp,
  savedRewardedGameIds: savedState.cardGameRewardedGameIds,
});
// The talks a resident begins and the talk the world runs, held by id, with their words, the quest talks a resident's
// Standing talk offers and the duel a resident offers from each talk
const { beginTalk, endTalk, gcgGameId, residentInteractables, talk, talkDuelGameId, talkOffers, talkTextMap } =
  useWorldTalks({
    claimKatheryneBonus,
    frostbearingTreeLevels,
    getCardGameExp: () => cardGameExp.value,
    getGameClockMinutes: () => windrise.value?.gameClock.minutes,
    getResidents,
    getResidentSpot: (residentId) => windrise.value?.residentSpots.get(residentId),
    grantRewards,
    offeringProgressMap,
  });
// The vendor the shop sells from, and the purchases the save holds at each shop. They start before the save watches
// Them, as the chests do
const worldShopStore = useWorldShopStore();
const { start: startShop, stop: stopShop } = worldShopStore;
startShop(savedState.shopPurchases);
onUnmounted(stopShop);
// The Spiral Abyss starts over the area its entrance stands in and the progress the save holds, and stops as the
// Session unmounts
startSpiralAbyss({
  areaId: findAreaAt(catalogue, ABYSS_ENTRANCE_POSITION.x, ABYSS_ENTRANCE_POSITION.z)?.id ?? "",
  savedProgressMap: savedState.spiralAbyssProgressMap,
});
onUnmounted(stopSpiralAbyss);
// The doings the world places and the ids the save records of them as done, which each area's exploration counts
const { placedDoings, recordedDoingIds } = useWorldDoings({ monumentPlaces, timeTrialPlaces });
// The landmarks the world holds and the ones the player has unlocked, with the first unlock of each paid and the pose a
// Jump lands at, and Mondstadt's Reputation with the rewards the exploration and the finished requests pay into it
const worldMapStore = useWorldMapStore();
const { jumpPose, mapZoom, subareaLabels, unlockedLandmarks } = storeToRefs(worldMapStore);
const { jumpTo, start: startMap, stop: stopMap } = worldMapStore;
startMap(catalogue, regionDataBaseUrl, savedState.unlockedLandmarkIds);
onUnmounted(stopMap);
// The areas the map counts the exploration of, with the doings the save records counted toward them
const { explorationAreas } = useWorldExploration({
  catalogue,
  placedDoings,
  recordedDoingIds,
  savedUnlockedLandmarkIds: savedState.unlockedLandmarkIds,
});
// A character's name in the reader's language, read from the game's text by its data's name
const getCharacterName = (characterId: number) =>
  nameText[statTables.characterDataMap.get(characterId)?.nameTextId ?? ""] || "";
// The world's developer commands, which read and change the state the stores hold, and join the registry while it is
// Mounted; the scene's clock and weather are read through the Windrise scene
useWorldDevHandles({
  body: characterBody,
  catalogue,
  devRegistry,
  getCharacterName,
  getGameClock: () => windrise.value?.gameClock,
  getWeather: () => windrise.value?.areaWeather,
  inputTarget: window,
});
// The expeditions out from the Adventurers' Guild, held by their store, and the roster the expedition picker lists
const worldExpeditionStore = useWorldExpeditionStore();
const { expeditions } = storeToRefs(worldExpeditionStore);
const { stop: stopExpeditions } = worldExpeditionStore;
onUnmounted(stopExpeditions);
const { characterPassiveGroupIdMap, downCharacterIds, expeditionCharacters } = useWorldExpeditionRoster({
  characterTalentKits,
  getCharacterName,
});
// The regions the world has loaded, which each region's outcrops are read for as it is entered
const loadedRegionIds = computed(() => [...(windrise.value?.regionDataMap.keys() ?? [])]);
// The ley line outcrops the world draws: a touch starts a blossom's fight, a camp's last enemy reveals it, and F claims
// It with resin, and each region's day is drawn at the daily reset. The outcrop places of each region the world has
// Loaded, by the region's id
const outcropPlacesMap = computed(
  () =>
    new Map(
      Array.from(windrise.value?.regionDataMap ?? [], ([regionId, { outcropPlaces }]): [string, OutcropPlacement[]] => [
        regionId,
        outcropPlaces,
      ]),
    ),
);
// The mining outcrops of each region the world has loaded, drawn at the daily reset and struck as the ores are
const { minedOutcrops, standingMiningOutcrops, strikeMiningOutcrops } = useMiningOutcrops({
  kitRandom: () => kitContext.random(),
  regionIds: loadedRegionIds,
  savedMinedOutcrops: savedState.minedOutcrops,
});
const { chooseOutcropClaim, claimPrompt, closeOutcropClaim, outcropCamps, outcropInteractables, restoreOutcropClaim } =
  useWorldOutcrops({
    characterBody,
    enemyMap: kitContext.enemyMap,
    kitRandom: () => kitContext.random(),
    placesMap: outcropPlacesMap,
    regionCityIds,
  });
// The Trounce Blossoms a defeated normal boss leaves, claimed at its place by F for the Original Resin its claim costs
const {
  chooseTrounceBlossomClaim,
  claimPrompt: trounceClaimPrompt,
  closeTrounceBlossomClaim,
  forgetTrounceBlossom,
  lastTeleportAts,
  trounceBlossomInteractables,
  trounceBlossoms,
} = useWorldTrounceBlossoms({
  catalogue,
  emitGrant: () => emit("grant"),
  enemyKindMap: enemyTables.enemyKindMap,
  savedState,
});
const {
  challengeWeeklyBoss,
  chooseDomainTreeClaim,
  claimWeeklyBossFirstClearReward,
  closeDomainTreeClaim,
  domainArena,
  domainCamps,
  domainClaimOffers,
  domainLevelRows,
  enterDomainLevel,
  handbookDomains,
  isDomainTreeRaised,
  leaveDomain,
  partyDownClaim,
  unlockedDomainEntrances,
} = useWorldDomains({
  domainChallengeLevels: computed(() => records.value.domainChallengeLevels ?? {}),
  kitEffectState: kitContext.kitEffectState,
  queueBossAttacks,
  random: () => kitContext.random(),
  reviveFallenParty,
});
registerPartyDown(PartyDownClaimOrder.Domain, partyDownClaim);
// The enemies in the world are the ley line outcrops' fighting camps, the domain challenge's camp and the taken
// Bounty's camp
const fightingCamps = computed(() => [
  ...outcropCamps.value,
  ...domainCamps.value,
  ...abyssCamps.value,
  ...bountyCamps.value,
]);
// What the character can act on in the world: each drop, named by its item, each resident of the regions in reach
// Whose talk the world holds, named by its text, each locked jump landmark, a domain entrance among them, which it
// Resonates with, and the Crafting bench, named by its title. Each stands on the ground beneath its point
// The prompts beside the character, joined from every source that offers one
const { interactables, interactionPrompts, pressInteractable } = useWorldInteractables({
  blacksmithPlace,
  characterBody,
  craftingBenchPlace,
  domainArena,
  fishingPointPlaces,
  frostbearingTreePlaces,
  getMemberMaxHealth,
  homePotPoint,
  homeRealmVisit,
  input,
  inputState,
  isDomainTreeRaised,
  isFishingOpen,
  offeringInteractables,
  outcropInteractables,
  residentInteractables,
  shrineInteractables,
  trounceBlossomInteractables,
  unlockedDomainEntrances,
});
// What using the interactable the player is prompted on does, joined from the features that act on it
const character = shallowRef<InstanceType<typeof WorldCharacter> | null>(null);
// The scene's parts by their refs, which the canvas binds to them and the session reads through
const sceneRefs = { canvas, character, windrise };
// Entering combat returns the camera to its default distance, keeping the look it has
events.on("enterCombat", () => character.value?.returnToDefaultDistance());
// Whether the world is paused, read as the HUD's visibility and the frame step
const checkIsPaused = () => isPaused;
// Whether the HUD is hidden, and drawn over the world
const { isHudShown } = useWorldHudVisibility({
  checkIsCameraHeld: () => cameraPose !== undefined,
  checkIsPaused,
  checkIsWitnessed: () => isWitnessed,
  inputState,
  screenBehaviour,
});
const { isShortcutWheelOpen, shortcutWheelDirectionCount, shortcutWheelPickedIndex } = useWorldShortcutWheel({
  inputState,
});
// Whether the device's main pointer is a finger, which the HUD draws the touch layout for
const isTouch = useMediaQuery("(pointer: coarse)");
// The camera the world is drawn through, where it stands and the rotation a reference holds it at
const { cameraRotation, getCamera, readCameraPosition } = useWorldCamera({
  canvas,
  checkIsPaused: () => isPaused,
  getCameraPose: () => cameraPose,
  origin,
});
const { hudFrame, mapCamera } = useWorldHudFrame({
  characterBody,
  getCamera,
  getCapsuleHeight: () => locomotion.value.capsuleHeight,
  getEquippedGadgetCooldown,
  getStamina: () => character.value?.stamina.value ?? staminaMaximum.value,
  origin,
  staminaMaximum,
});
// The locked jump landmark the HUD points to
const { pointedLandmark } = useWorldPointedLandmark({ mapCamera });
// The character on the field's locomotion phase and max HP, read each frame through their getters by the sheer cold
// Gauge, which takes no step while either is missing
const getPhase = () => character.value?.phase;
const getMaxHealth = () => getMemberMaxHealth(activeCharacterId.value);
const getAntiColdRatio = () => getTeamAntiColdRatio(kitContext.kitEffectState.effects);
// The max health the Blessing screen heals a member up to, zero while the member has no combatant built
const getStatueMaxHealth = (characterId: number) => getMemberMaxHealth(characterId) ?? 0;
// Where the quests' targets stand from the character, which the quest screen and the tracker read
const { questDistanceMap, questMark } = useWorldQuestTargets({ inputState, mapCamera, windrise });
const { liftTeleport, placeTeleport } = useWorldTeleportPlacement({ character, windrise });
defineExpose({ jumpTo, readCameraPosition });
// The stores write their own slices of the save, which the sync collects. The slices the composables hold come through
// Here, and so do the systems the save carries as it was read: the Companionship EXP, the realm's placements and
// Plantings, the investigation day and the Traveler's name have no source that changes them yet
useWorldSaveSync({
  emitSave: (newSave) => emit("save", newSave),
  getSaveState: () => ({
    cardGameExp: cardGameExp.value,
    cardGameRewardedGameIds: cardGameRewardedGameIds.value,
    characterCopyCountMap: characterCopyCountMap.value,
    characters: playerRoster.value?.characters ?? characters.value,
    commissionDay: commissionDay.value,
    companionshipExpMap: savedState.companionshipExpMap,
    encounterPoints: encounterPoints.value,
    fishingCatchAts: fishingCatchAts.value,
    homePlacements: savedState.homePlacements,
    homePlantings: savedState.homePlantings,
    investigationDay: savedState.investigationDay,
    lastTeleportAts: lastTeleportAts.value,
    longTermEncounterPoints: longTermEncounterPoints.value,
    minedOutcrops: minedOutcrops.value,
    party: playerRoster.value?.party ?? party,
    spiralAbyssProgressMap: abyssProgressMap.value,
    travelerName: savedState.travelerName,
    trounceBlossoms: trounceBlossoms.value,
  }),
});
</script>

<template>
  <div ref="worldScreen" class="world-screen">
    <WorldSessionCanvas
      :active-character-id
      :adventure-rank-tables
      :boss-defeat-map
      :bounty-trail-ends
      :camera-pose
      :camera-rotation
      :canvas-dpr
      :catalogue
      :character-body
      :character-id-pack-reader-map
      :create-terrain-worker
      :dev-registry
      :elemental-sight
      :enemy-respawn-map
      :enemy-tables
      :fighting-camps
      :fishing-props
      :fishing-scene
      :frostbearing-tree-places
      :game-data-base-url
      :get-anti-cold-ratio
      :get-current-ground-height
      :get-ground-height
      :get-max-health
      :get-phase
      :get-world-now
      :grass-trail
      :held-minutes
      :home-realm-visit
      :input-state
      :interactables
      :is-paused
      :is-screen-held="screenBehaviour.isHeld"
      :is-shortcut-wheel-open
      :is-storm-restored
      :is-tuning
      :is-witnessed
      :kit-context
      :landmark-collider
      :last-teleport-ats
      :locomotion
      :material-sources
      :origin
      :quest-target-id
      :quest-target-ids
      :region-data-base-url
      :scene-export-base-url
      :scene-refs
      :screen-kind
      :seelies="puzzleSeelies"
      :standing-mining-outcrops
      :trounce-blossoms
      :unfound-oculus-places
      :windrise-data
      :world-level
      :world-quality-tier
      @before-loop="(frame) => stepFrame(frame)"
      @camp-locks="(locks) => (campLockSources = locks)"
      @charge="chargeParty()"
      @clear-camp="(camp) => events.emit('clearCamp', camp)"
      @clear-kit-effects="clearKitEffects()"
      @cold-damage="(damage) => coldDamageParty(damage)"
      @defeat="(enemy, enemyDrops) => defeatEnemy(enemy, enemyDrops)"
      @drown="respawnParty()"
      @enter-combat="events.emit('enterCombat')"
      @error="(error) => onCanvasError(error)"
      @leave-combat="events.emit('leaveCombat')"
      @loop="liftTeleport()"
      @ready="onReady()"
      @respawn="(spawnKey) => {
        forgetTrounceBlossom(spawnKey);
        forgetBossDefeat(spawnKey);
      }"
      @save-boss-defeat="(spawnKey, defeatedAt) => setBossDefeatAt(spawnKey, defeatedAt)"
      @save-respawn="(spawnKey, respawnAt) => setEnemyRespawnAt(spawnKey, respawnAt)"
      @shield-break="(enemy) => events.emit('shieldBreak', enemy)"
      @sheer-cold="(value) => (hudFrame.sheerCold = value)"
      @strike="(enemy, taunt) => strikeParty(enemy, taunt)"
      @strike-ore="(body, hit) => {
        strikeGatheringOres(body, hit, kitContext.random);
        strikeMiningOutcrops(body, hit, kitContext.random);
      }"
      @strike-puzzle="(body, hit) => strikeWorldPuzzles(body, hit)"
      @trigger-health-change="(change) => events.emit('partyHealthChanged', change)"
      @trigger-reaction="(enemy, reactions) => events.emit('reactionTriggered', enemy, reactions)"
    />
    <WorldEnemyNameTags
      :elemental-sight
      :enemy-kind-map="enemyTables.enemyKindMap"
      :enemy-map="kitContext.enemyMap"
      :get-camera
      :get-ground-height
      :name-text
      :origin
    />
    <WorldEffects :effects="kitContext.worldEffects" :get-camera :get-ground-height :origin />
    <div v-if="isShortcutWheelOpen" class="shortcut-wheel">
      <HudShortcutWheel
        :direction-count="shortcutWheelDirectionCount"
        :game-text
        :picked-index="shortcutWheelPickedIndex"
      />
    </div>
    <HudNavigation
      v-if="isHudShown && pointedLandmark"
      :get-camera
      :get-ground-height
      :landmark="pointedLandmark"
      :origin
    />
    <HudScreen
      v-if="isHudShown"
      :camera="mapCamera"
      :catalogue
      :character-data-map="statTables.characterDataMap"
      :character-id-skill-glyphs-map
      :frame="hudFrame"
      :game-text
      :gadget-cooldown-seconds="equippedGadget?.cooldownSeconds"
      :input
      :interaction-prompts
      :interface-rects="hudInterfaceRects"
      :is-quick-swap-open
      :is-touch
      :landmarks="unlockedLandmarks"
      :max-stamina="staminaMaximum"
      :member="hudMember"
      :name-text-map="nameText"
      :near-oculus-places
      :party
      :quest-mark
      :quest-progress="trackerQuest && questProgressMap.get(trackerQuest.id)"
      :quest-text-map
      :tracked-quest="trackerQuest"
      :traveler-name="savedState.travelerName"
      :trial-seconds-remaining
      @open-map="screenKind = ScreenKind.Map"
      @open:menu="screenKind = ScreenKind.PaimonMenu"
      @press="(id) => pressInteractable(id)"
    >
      <template #prompts>
        <TipPopup
          v-if="showingTip"
          :game-text
          :subtitle="tipText[showingTip.subtitleTextId] || ''"
          :title="tipText[showingTip.titleTextId] || ''"
          @close="closeTip()"
        />
        <OfferChoice
          v-if="claimPrompt"
          :is-restorable="claimPrompt.canRestore ? true : undefined"
          :game-text
          :offers="claimPrompt.offers"
          @choose="(offer) => chooseOutcropClaim(offer, getWorldNow(), worldLevel, kitContext.random)"
          @close="closeOutcropClaim()"
          @restore="restoreOutcropClaim(getWorldNow())"
        />
        <OfferChoice
          v-if="trounceClaimPrompt"
          :game-text
          :offers="trounceClaimPrompt.offers"
          @choose="chooseTrounceBlossomClaim(getWorldNow(), worldLevel, kitContext.random)"
          @close="closeTrounceBlossomClaim()"
        />
        <OfferChoice
          v-if="domainClaimOffers"
          :game-text
          :offers="domainClaimOffers"
          @choose="(offer) => chooseDomainTreeClaim(offer, getWorldNow())"
          @close="closeDomainTreeClaim()"
        />
        <p v-if="bagFullHint" class="bag-full-hint">{{ bagFullHint }}</p>
      </template>
    </HudScreen>
    <MenuScreen
      v-model:screen-kind="screenKind"
      :account-avatar-url
      :account-name
      :adventure-exp-progress
      :adventure-rank="rank"
      :alerted-icons="[]"
      :finished-main-quest-ids
      :game-text
      :is-world-level-adjustable
      :is-world-level-lowered="worldLevelAdjustment.isLowered"
      :namecard-item-id
      :namecards="profileNamecards"
      :server-clock-offset-ms
      :traveler-birthday
      :world-level
      :world-level-changed-at="worldLevelAdjustment.changedAt"
      @pick-namecard="(itemId) => setNamecardItemId(itemId)"
      @quit="emit('quit')"
      @set-birthday="(birthday) => chooseTravelerBirthday(birthday)"
      @toggle-world-level="toggleWorldLevel()"
    >
      <template #[ScreenKind.Map]>
        <MapOverlay
          v-model:metres="mapZoom"
          :camera="mapCamera"
          :catalogue
          :exploration-areas
          :game-text
          :landmarks="unlockedLandmarks"
          :name-text
          :recorded-doing-ids
          :now="worldNow"
          :resin-param
          :subarea-labels
          :wallet
          @close="closeScreen()"
          @update:wallet="(nextWallet) => setWallet(nextWallet)"
          @jump="(pose) => {
            closeScreen();
            teleport(pose, jumpTo);
          }"
        />
      </template>
      <template v-if="achievementData" #[ScreenKind.Achievements]>
        <WorldSessionAchievement />
      </template>
      <template v-if="archiveData" #[ScreenKind.Archive]>
        <WorldSessionArchive :stat-tables />
      </template>
      <template v-if="mailData" #[ScreenKind.Mail]>
        <WorldMail @close="closeScreen()" />
      </template>
      <template #[ScreenKind.Quests]>
        <QuestScreen
          :game-text
          :quest-chapters
          :quest-distance-map
          :quest-progress-map
          :quests="questsInProgress"
          :text-map="questTextMap"
          :tracked-quest-id
          @close="closeScreen()"
          @navigate="(questId) => (trackedQuestId = questId)"
        />
      </template>
      <template #[ScreenKind.AdventurerHandbook]>
        <!-- The world keeps no investigations yet, so the Experience page opens on an empty panel -->
        <HandbookScreen
          :commissions="[]"
          :completed-count="0"
          :is-long-term-encounter-point-usable="isAdventureEncountersUnlocked && isLongTermPointConvertible"
          :day-commissions="handbookDayCommissions"
          :domains="handbookDomains"
          :encounter-point-limit
          :encounter-points="wholeEncounterPoints"
          :game-text
          :investigation-rewards="[]"
          :is-adventure-encounters-unlocked
          :is-reward-claimed="false"
          :long-term-encounter-points="wholeLongTermEncounterPoints"
          :name-text
          :total-count="0"
          @challenge="(landmark) => challengeWeeklyBoss(landmark)"
          @claim-commission="(commissionId) => claimCommission(commissionId)"
          @claim-first-clear="(entryId) => claimWeeklyBossFirstClearReward(entryId)"
          @close="closeScreen()"
          @use-long-term-encounter-points="convertLongTermPoint()"
        />
      </template>
      <template #[ScreenKind.Character]>
        <CharacterScreen
          v-if="records.talentUpgradeMap"
          v-model:characters="characters"
          v-model:wallet="wallet"
          :active-character-id
          :adventure-rank="rank"
          :character-talent-kits
          :character-id-constellations-map
          :companionship-exp-map="savedState.companionshipExpMap"
          :game-data-base-url
          :game-text
          :initial-tab="CharacterMenuTab.Attributes"
          :inventory
          :is-touch
          :item-rooms
          :language
          :material-data-map
          :max-stamina="staminaMaximum"
          :name-text
          :reliquary-sets
          :stat-tables
          :talent-upgrade-map="records.talentUpgradeMap"
          :traveler-bonus-lines
          :traveler-element
          @close="closeScreen()"
          @update:inventory="(nextInventory) => setInventory(nextInventory)"
        >
          <template #scene="{ characterId, element, tab }">
            <CharacterScene :character-pack-reader="characterIdPackReaderMap.get(characterId)" :element :tab />
          </template>
          <template #default="{ characterId }">
            <CharacterTerms :key="characterId" :character-id :character-id-pack-reader-map />
          </template>
        </CharacterScreen>
      </template>
      <template #[ScreenKind.Inventory]>
        <InventoryScreen
          v-if="records.craftingRecipes && records.dishes && records.forgeRecipes && records.homeBlueprints"
          :blueprint-map
          :cooking-progress
          :crafting-progress
          :crafting-recipe-map
          :item-id-dish-use-map
          :forge-progress
          :forge-recipe-map
          :game-text
          :gadget-rows
          :home-progress
          :initial-category="ItemCategory.Weapon"
          initial-selected-id=""
          :initial-sort="InventorySort.Level"
          :instruction-recipe-map
          :inventory
          :item-rooms
          :material-data-map
          :names="nameText"
          :wallet
          :weapon-details="bagWeaponDetails"
          @close="closeScreen()"
          @destroy="(destruction) => applyDestruction(destruction)"
          @update:inventory="(nextInventory) => setInventory(nextInventory)"
          @use="(entryId, count) => useBagEntry(entryId, count)"
        />
      </template>
      <template #[ScreenKind.Wish]>
        <WorldSessionWish
          :character-id-stella-fortuna-name-text-id-map
          :stat-tables
          :trials
          @start-trial="(trial) => openTrial(trial)"
        />
      </template>
      <template #[ScreenKind.PaimonsBargains]>
        <WorldSessionShopBargains :stat-tables />
      </template>
      <!-- The Time screen dials the hour and confirming sets the world's clock to it, from which the world runs on -->
      <template v-if="windrise" #[ScreenKind.Time]>
        <MenuTime
          v-model:is-storm-restored="isStormRestored"
          :clock-minutes="windrise.gameClock.minutes"
          :game-text
          @close="closeScreen()"
          @confirm="(minutes) => {
            if (windrise) windrise.gameClock.minutes = minutes;
            closeScreen();
          }"
        />
      </template>
      <template #[ScreenKind.Settings]>
        <MenuSettings
          v-model:settings="settings"
          :default-quality-tier="qualityTier"
          :game-text
          :language
          @close="closeScreen()"
        />
      </template>
      <template #[ScreenKind.PartySetup]>
        <WorldSessionParty :character-id-pack-reader-map :stat-tables :traveler-name="savedState.travelerName" />
      </template>
    </MenuScreen>
    <GameOverScreen
      v-if="screenKind === ScreenKind.GameOver"
      :game-text
      @revive="
        reviveFallenParty();
        closeScreen();
      "
    />
    <DialogueTalk
      v-if="screenKind === ScreenKind.Dialogue && talk"
      :key="talk.id"
      :game-text
      :is-duel-offered="talkDuelGameId !== undefined"
      :offers="talkOffers"
      :talk
      :text-map="talkTextMap"
      @begin="(talkId) => beginTalk(talkId)"
      @duel="
        gcgGameId = talkDuelGameId;
        screenKind = ScreenKind.GcgDuel;
      "
      @end="endTalk()"
    />
    <WorldSessionReputation :random="kitContext.random" />
    <GcgSession
      v-if="screenKind === ScreenKind.GcgDuel && gcgGameId !== undefined"
      :game-data-base-url
      :game-id="gcgGameId"
      :game-text
      :language
      @leave="(won) => {
        payCardGameReward(gcgGameId, won);
        gcgGameId = undefined;
        closeScreen();
      }"
    />
    <FishingScreen v-if="screenKind === ScreenKind.Fishing" :game-text :view="castView" />
    <WorldSessionShop />
    <ExpeditionLoader
      v-if="screenKind === ScreenKind.Expedition"
      v-model:expeditions="expeditions"
      :adventure-rank="rank"
      :characters="expeditionCharacters"
      :character-passive-group-id-map
      :completed-quest-ids="completedMainQuestIds"
      :down-character-ids
      :game-data-base-url
      :game-text
      :inventory
      :item-rooms
      :material-data-map
      :name-text
      :now="worldNow"
      :random="kitContext.random"
      :region-statue-progress-map
      :wallet
      @close="closeScreen()"
      @update:inventory="(nextInventory) => setInventory(nextInventory)"
      @update:wallet="(nextWallet) => setWallet(nextWallet)"
    />
    <WorldSessionStatue :get-max-health="getStatueMaxHealth" :get-name="getCharacterName" />
    <DomainScreen
      v-if="screenKind === ScreenKind.Domain && records.domainChallengeLevels"
      :game-text
      :is-in-domain="domainArena !== undefined"
      :levels="domainLevelRows"
      @close="closeScreen()"
      @enter="(dungeonId) => enterDomainLevel(dungeonId)"
      @leave="
        leaveDomain();
        closeScreen();
      "
    />
    <SpiralAbyssEntryScreen
      v-if="screenKind === ScreenKind.SpiralAbyss"
      :blessing="abyssBlessing"
      :floors="abyssFloorsOffered"
      :game-text
      :name-text
      @choose="(floorId, chamberId) => {
        enterAbyssChamber(floorId, chamberId);
        closeScreen();
      }"
      @close="closeScreen()"
    />
    <SpiralAbyssBenediction
      v-if="abyssChoices"
      :chamber="abyssChoiceChamberIndex"
      :choices="abyssChoices"
      :floor="abyssChoiceFloorIndex"
      :game-text
      :name-text
      @choose="(towerBuffId) => chooseAbyssBenediction(towerBuffId)"
    />
    <WorldSessionCooking :random="kitContext.random" />
    <WorldSessionCrafting
      :artifact-main-affix-pools
      :artifact-rarity-data-map
      :get-character-name
      :random="kitContext.random"
      :reliquary-piece-entry-map
      :reliquary-sets
      :resin-param
      :stat-tables
    />
    <WorldSessionForge :random="kitContext.random" :resin-param :stat-tables />
    <div class="teleport-fade" :class="{ faded: jumpPose }" @transitionend="placeTeleport()" />
  </div>
</template>

<style scoped>
/* Provisional: where the game's hint sits and how long it stays wait on the bag-full hint clip in the roadmap's
   References sought list, of the English client at 1080 high */
.bag-full-hint {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  margin: 0;
  color: v-bind(GAME_CREAM);
  text-shadow: 0 0 4px rgb(0 0 0 / 0.8);
}

/* The shortcut wheel centred over the world, its size the shorter side of the view so it fits any window */
.shortcut-wheel {
  position: absolute;
  top: 50%;
  left: 50%;
  width: min(60dvh, 60vw);
  aspect-ratio: 1;
  pointer-events: none;
  transform: translate(-50%, -50%);
}

/* The package carries no utility classes, so the screen fills its host with a style of its own */
.world-screen {
  position: relative;
  width: 100%;
  height: 100%;
}

/* The teleport's fade to the loading screen's background and back, its durations read off the teleport clip */
.teleport-fade {
  position: absolute;
  background: #e9ece9;
  inset: 0;
  opacity: 0;
  pointer-events: none;
  transition: opacity v-bind(TELEPORT_FADE_IN_DURATION) linear;
}

.teleport-fade.faded {
  opacity: 1;
  transition-duration: v-bind(TELEPORT_FADE_OUT_DURATION);
}

.world-screen :deep(canvas) {
  /* A drag on the world turns the camera, so a touch is never taken for scrolling or zooming the page */
  touch-action: none;
}
</style>
