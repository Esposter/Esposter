<script setup lang="ts">
import type WorldCharacter from "#src/components/World/Character/Index.vue";
import type WorldWindrise from "#src/components/World/Windrise/Index.vue";
import type { OutcropPlacement } from "#src/models/leyLine/OutcropPlacement";
import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { RegionId } from "#src/models/shared/RegionId";
import type { WorldScreenProps } from "#src/models/world/WorldScreenProps";
import type { WorldTables } from "#src/models/world/WorldTables";

import DialogueTalk from "#src/components/Dialogue/Talk/Index.vue";
import FishingScreen from "#src/components/Fishing/Screen/Index.vue";
import HudNavigation from "#src/components/Hud/Navigation/Index.vue";
import HudScreen from "#src/components/Hud/Screen/Index.vue";
import OfferChoice from "#src/components/Interaction/OfferChoice/Index.vue";
import InventoryScreen from "#src/components/Inventory/Screen/Index.vue";
import LoadingTeleport from "#src/components/Loading/Teleport/Index.vue";
import MapOverlay from "#src/components/Map/Overlay/Index.vue";
import MenuPlaceholder from "#src/components/Menu/Placeholder/Index.vue";
import MenuScreen from "#src/components/Menu/Screen/Index.vue";
import QuestScreen from "#src/components/Quest/Screen/Index.vue";
import WorldEffects from "#src/components/World/Effects/Index.vue";
import WorldEnemyNameTags from "#src/components/World/EnemyNameTags/Index.vue";
import WorldMail from "#src/components/World/Mail/Index.vue";
import WorldSessionAchievement from "#src/components/World/Session/Achievement/Index.vue";
import WorldSessionArchive from "#src/components/World/Session/Archive/Index.vue";
import WorldSessionBagFullHint from "#src/components/World/Session/BagFullHint/Index.vue";
import WorldSessionCanvas from "#src/components/World/Session/Canvas/Index.vue";
import WorldSessionCharacter from "#src/components/World/Session/Character/Index.vue";
import WorldSessionCooking from "#src/components/World/Session/Cooking/Index.vue";
import WorldSessionCrafting from "#src/components/World/Session/Crafting/Index.vue";
import WorldSessionDomain from "#src/components/World/Session/Domain/Index.vue";
import WorldSessionDomainClaim from "#src/components/World/Session/DomainClaim/Index.vue";
import WorldSessionExpedition from "#src/components/World/Session/Expedition/Index.vue";
import WorldSessionForge from "#src/components/World/Session/Forge/Index.vue";
import WorldSessionGameOver from "#src/components/World/Session/GameOver/Index.vue";
import WorldSessionHandbook from "#src/components/World/Session/Handbook/Index.vue";
import WorldSessionParty from "#src/components/World/Session/Party/Index.vue";
import WorldSessionReputation from "#src/components/World/Session/Reputation/Index.vue";
import WorldSessionSettings from "#src/components/World/Session/Settings/Index.vue";
import WorldSessionShopBargains from "#src/components/World/Session/Shop/Bargains/Index.vue";
import WorldSessionShop from "#src/components/World/Session/Shop/Index.vue";
import WorldSessionShortcutWheel from "#src/components/World/Session/ShortcutWheel/Index.vue";
import WorldSessionSpiralAbyss from "#src/components/World/Session/SpiralAbyss/Index.vue";
import WorldSessionStatue from "#src/components/World/Session/Statue/Index.vue";
import WorldSessionTime from "#src/components/World/Session/Time/Index.vue";
import WorldSessionTip from "#src/components/World/Session/Tip/Index.vue";
import WorldSessionWeapon from "#src/components/World/Session/Weapon/Index.vue";
import WorldSessionWish from "#src/components/World/Session/Wish/Index.vue";
import { useWorldDoings } from "#src/composables/useWorldDoings";
import { useWorldExploration } from "#src/composables/useWorldExploration";
import { useWorldSaveSync } from "#src/composables/useWorldSaveSync";
import { useMenuNavigation } from "#src/composables/world/session/useMenuNavigation";
import { useMiningOutcrops } from "#src/composables/world/session/useMiningOutcrops";
import { useWorldBagUse } from "#src/composables/world/session/useWorldBagUse";
import { useWorldCardGame } from "#src/composables/world/session/useWorldCardGame";
import { useWorldClock } from "#src/composables/world/session/useWorldClock";
import { useWorldCommissionClaims } from "#src/composables/world/session/useWorldCommissionClaims";
import { useWorldDevHandles } from "#src/composables/world/session/useWorldDevHandles";
import { useWorldDishes } from "#src/composables/world/session/useWorldDishes";
import { useWorldElementalSight } from "#src/composables/world/session/useWorldElementalSight";
import { useWorldGadgets } from "#src/composables/world/session/useWorldGadgets";
import { useWorldHomeRealm } from "#src/composables/world/session/useWorldHomeRealm";
import { useWorldHudFrame } from "#src/composables/world/session/useWorldHudFrame";
import { useWorldHudVisibility } from "#src/composables/world/session/useWorldHudVisibility";
import { useWorldInteractables } from "#src/composables/world/session/useWorldInteractables";
import { useWorldOfferings } from "#src/composables/world/session/useWorldOfferings";
import { useWorldOutcrops } from "#src/composables/world/session/useWorldOutcrops";
import { useWorldPointedLandmark } from "#src/composables/world/session/useWorldPointedLandmark";
import { useWorldQuestRewards } from "#src/composables/world/session/useWorldQuestRewards";
import { useWorldQuestTargets } from "#src/composables/world/session/useWorldQuestTargets";
import { useWorldScreenBehaviour } from "#src/composables/world/session/useWorldScreenBehaviour";
import { useWorldShrines } from "#src/composables/world/session/useWorldShrines";
import { useWorldTalks } from "#src/composables/world/session/useWorldTalks";
import { useWorldTeleportPlacement } from "#src/composables/world/session/useWorldTeleportPlacement";
import { useWorldTrounceBlossoms } from "#src/composables/world/session/useWorldTrounceBlossoms";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { createWindowInputTarget } from "#src/services/input/createWindowInputTarget";
import { getBagWeaponDetails } from "#src/services/inventory/getBagWeaponDetails";
import { TELEPORT_FADE_IN_DURATION, TELEPORT_FADE_OUT_DURATION } from "#src/services/map/constants";
import { findRegionIdAt } from "#src/services/map/findRegionIdAt";
import { EMPTY_GENSHIN_SAVE } from "#src/services/save/constants";
import { readGenshinSave } from "#src/services/save/readGenshinSave";
import { SceneWitnessKey } from "#src/services/scene/SceneWitnessKey";
import { createUnlockItemMap } from "#src/services/shared/createUnlockItemMap";
import { getTeamAntiColdRatio } from "#src/services/sheerCold/getTeamAntiColdRatio";
import { checkIsDaylight } from "#src/services/time/checkIsDaylight";
import { MINUTES_PER_HOUR } from "#src/services/time/constants";
import { useWorldCookingStore } from "#src/store/economy/cooking";
import { useWorldCraftingStore } from "#src/store/economy/crafting";
import { useWorldForgeStore } from "#src/store/economy/forge";
import { useWorldMailStore } from "#src/store/economy/mail";
import { useWorldShopStore } from "#src/store/economy/shop";
import { useWorldWishStore } from "#src/store/economy/wish";
import { useWorldCampsStore } from "#src/store/encounters/camps";
import { useWorldCombatStore } from "#src/store/encounters/combat";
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
import { useWorldCommissionsStore } from "#src/store/progression/commissions";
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
import { useWorldBagStore } from "#src/store/session/bag";
import { useWorldCameraStore } from "#src/store/session/camera";
import { useWorldFrameStore } from "#src/store/session/frame";
import { useWorldInteractionStore } from "#src/store/session/interaction";
import { useWorldPartyDownStore } from "#src/store/session/partyDown";
import { useWorldRecordsStore } from "#src/store/session/records";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldSettingsStore } from "#src/store/session/settings";
import { useWorldShortcutWheelStore } from "#src/store/session/shortcutWheel";
import { useWorldTablesStore } from "#src/store/session/tables";
import { useWorldWeaponArtStore } from "#src/store/session/weaponArt";
import { useWorldGroundStore } from "#src/store/world/ground";
import { useWorldLoadingScreenStore } from "#src/store/world/loadingScreen";
import { useWorldMapStore } from "#src/store/world/map";
import { useWorldPuzzlesStore } from "#src/store/world/puzzles";
import { useWorldReachStore } from "#src/store/world/reach";
import { useWorldRestorativePowerStore } from "#src/store/world/restorativePower";
import { useWorldStatuesStore } from "#src/store/world/statues";
import { useWorldWeatherStore } from "#src/store/world/weather";
import { useMediaQuery } from "@vueuse/core";
import { createGrassTrail, createInput, createLandmarkCollider, QualityTierSettingsMap } from "genshin-engine";
import { InventorySort, ItemCategory } from "genshin-interface";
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
// Quitting the game leaves the world, which its host does. A grant is a change to the bag, the wallet, the wish
// Counters or the achievements' progress, which the host saves once per tick, and a save is every change to what the
// World holds, which the host saves on its own cadence
const emit = defineEmits<{ grant: []; quit: []; ready: []; save: [save: GenshinSave] }>();
// The game's tables, which the stores read by dot in a computed or a function, are filled before any store starts
const worldTablesStore = useWorldTablesStore();
const { setTables, stop: stopTables } = worldTablesStore;
setTables({
  adventureRankTables,
  artifactMainAffixPools,
  catalogue,
  characterIdPackReaderMap,
  characterTalentKits,
  craftingBenchPlace,
  enemyTables,
  frostbearingTreeLevels,
  frostbearingTreePlaces,
  gameDataBaseUrl,
  gameText,
  hudInterfaceRects,
  itemRooms,
  language,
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
// The card game's session loads when a duel opens, so the world's first screen does not load the game's modules
const GcgSession = defineAsyncComponent(() => import("#src/components/Gcg/Session/Index.vue"));
// Whether the Time screen's weather control restores the Inazuma storms, which the world starts with lifted. Held by
// The weather store, which the session stops as it unmounts
const worldWeatherStore = useWorldWeatherStore();
const { isStormRestored } = storeToRefs(worldWeatherStore);
const { stop: stopWeather } = worldWeatherStore;
onUnmounted(stopWeather);
// The world on its own canvas: the camera circling Windrise's oak, and the scene it looks at. It is ready once the
// Scene has the ground and the landmarks of its first view, which keep loading while the world is paused. A world that
// Cannot start, where neither WebGPU nor WebGL 2 is available, is ready all the same, so a host waiting on it moves on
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
startFrame(input, inputState);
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
const { applyDestruction, events, markWorldReady, setInventory, setWallet, start, stop } = worldSessionStore;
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
start({ getWorldNow, qualityTier, worldNow }, { inventory: savedState.inventory, wallet: savedState.wallet });
onUnmounted(stop);
// The settings the device keeps, read as the session starts, so the world renders at the tier they hold then. Its
// Renderer and grass take the tier at setup, and a tier chosen in Settings is kept for the next start
const worldSettingsStore = useWorldSettingsStore();
const { settings } = storeToRefs(worldSettingsStore);
const { start: startSettings, stop: stopSettings } = worldSettingsStore;
startSettings();
onUnmounted(stopSettings);
const worldQualityTier = settings.value.qualityTier;
const { maxPixelRatio } = QualityTierSettingsMap[worldQualityTier];
// The canvas's pixel ratio, held as one value so the canvas keeps its prop identity across the root's renders
const canvasDpr: [number, number] = [1, maxPixelRatio];
// Every region's chests, each unopened one a row to open beneath its point, and opened on the key with the
// World's random. The store reads them from the scene's region chest map as each record arrives.
// They start before the save watches them, so the load is not a change the save grants
const worldChestsStore = useWorldChestsStore();
const { start: startChests, stop: stopChests } = worldChestsStore;
startChests({
  getRegionChestMap: () => windrise.value?.regionChestMap,
  openedChestIds: savedState.openedChestIds,
  random: () => kitContext.random(),
});
onUnmounted(stopChests);
// What the character on the field is drawn on, which the controller moves and the scene places among everything in the
// World
const characterBody = new Group();
// The Archive's entries, the volumes it reads and the defeats it counts, opened by the bag, the quests and the defeats.
// They start before the save watches them, as the chests do
const worldArchiveStore = useWorldArchiveStore();
const { start: startArchive, stop: stopArchive } = worldArchiveStore;
startArchive({ archiveKillsMap: savedState.archiveKillsMap, archiveProgressMap: savedState.archiveProgressMap });
onUnmounted(stopArchive);
// The statues' Oculi and resonances, which pay their levels as the bag's offers do, with the Oculi of
// The regions in reach. They start before the save watches them, as the chests do
const worldStatuesStore = useWorldStatuesStore();
const { start: startStatues, stop: stopStatues } = worldStatuesStore;
startStatues({
  characterBody,
  foundOculusIds: savedState.foundOculusIds,
  getMapCamera: () => mapCamera.value,
  getRegionOculusMap: () => windrise.value?.regionOculusMap,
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
// The realm's progress the save holds, which the save grants and the realm changes.
// It starts before the save watches it.
const worldHomeStore = useWorldHomeStore();
const { homeProgress } = storeToRefs(worldHomeStore);
const { start: startHome, stop: stopHome } = worldHomeStore;
startHome(savedState);
onUnmounted(stopHome);
// The offerings the save holds, which the save grants and the player's offerings change.
// They start before the save watches them.
const worldOfferingsStore = useWorldOfferingsStore();
const { offeringProgressMap } = storeToRefs(worldOfferingsStore);
const { start: startOfferings, stop: stopOfferings } = worldOfferingsStore;
startOfferings(savedState);
onUnmounted(stopOfferings);
// The namecard and the Traveler's birthday the save holds, which the profile sets.
// They start before the save watches them.
const worldProfileStore = useWorldProfileStore();
const { namecardItemId, profileNamecards, travelerBirthday } = storeToRefs(worldProfileStore);
const { chooseTravelerBirthday, setNamecardItemId, start: startProfile, stop: stopProfile } = worldProfileStore;
startProfile(savedState);
onUnmounted(stopProfile);
// The tips the world's save holds start as the world does, so a reload shows the queue as the save left it
const worldTipsStore = useWorldTipsStore();
const { start: startTips, stop: stopTips } = worldTipsStore;
startTips(savedState);
onUnmounted(stopTips);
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
const { adventureExpProgress, isWorldLevelAdjustable, rank, worldLevel, worldLevelAdjustment } =
  storeToRefs(worldAdventureRankStore);
const { start: startAdventureRank, stop: stopAdventureRank, toggleWorldLevel } = worldAdventureRankStore;
startAdventureRank({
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
const worldCommissionsStore = useWorldCommissionsStore();
const { commissionDay, commissionSlice, encounterPoints, longTermEncounterPoints } = storeToRefs(worldCommissionsStore);
const { start: startCommissions, stop: stopCommissions } = worldCommissionsStore;
startCommissions({
  commissionDay: savedState.commissionDay,
  encounterPoints: savedState.encounterPoints,
  longTermEncounterPoints: savedState.longTermEncounterPoints,
});
onUnmounted(stopCommissions);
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
// What of the world is near enough the character to be stood in it
const worldReachStore = useWorldReachStore();
const { start: startReach, stop: stopReach } = worldReachStore;
startReach(() => characterBody.position);
onUnmounted(stopReach);
// The world's one ground, which everything in the world stands on
const worldGroundStore = useWorldGroundStore();
const { getGroundHeight, getWaterLevel, start: startGround, stop: stopGround } = worldGroundStore;
const { groundHeight: getCurrentGroundHeight } = storeToRefs(worldGroundStore);
startGround({
  getIsInHomeRealm: () => homeRealmVisit.value !== undefined,
  getLaidRegions: () => [...(windrise.value?.laidRegionMap.values() ?? [])],
  getRegionWaters: () => Array.from(windrise.value?.regionDataMap.values() ?? [], ({ waters }) => waters),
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
const { materialSources } = storeToRefs(worldPickupsStore);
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
  savedSettledSeelieIds: savedState.settledSeelieIds,
  savedSolvedPuzzleIds: savedState.solvedPuzzleIds,
});
onUnmounted(stopPuzzles);
// Each shut shrine is offered beneath its point while the bag holds a key of its region, and opened with that key
const { shrineInteractables } = useWorldShrines();
const { campLockSources, openedChestIds } = storeToRefs(worldChestsStore);
// The gadget equipped to the quick-use slot, which Z uses once its cooldown group is ready
const { equippedGadget, gadgetRows, getEquippedGadgetCooldown, isQuickSwapOpen } = useWorldGadgets({
  characterBody,
  getRegionChestPlaces: (regionId) => (regionId && windrise.value?.regionChestMap.get(regionId)) || [],
  getRegionIdAt: (position) => findRegionIdAt(catalogue, position.x, position.z),
  getRegionPuzzlePlaces: (regionId) => (regionId && windrise.value?.regionPuzzlePlaceMap.get(regionId)) || [],
  inputState,
  openedChestIds,
  placeUsedGadget,
  settledSeelieIds,
});
// The Oculi not found, those near the camera and the one the body touches, with the levels the statues have reached
const { nearOculusPlaces, staminaMaximum, unfoundOculusPlaces } = storeToRefs(worldStatuesStore);
// The offerings the loaded regions stand in the world, each offered to from its point, whose levels are read from the
// Game's table as it is offered to, and whose rewards the bag has no room for drop at the offering
const offeringLandmarks = computed(() =>
  [...(windrise.value?.regionDataMap.values() ?? [])].flatMap(({ landmarks }) =>
    landmarks.flatMap((landmark) => (landmark.kind === LandmarkKind.Offering ? [landmark] : [])),
  ),
);
const { offeringInteractables } = useWorldOfferings({ offeringLandmarks, offeringProgressMap });
// The Traveler's resonated regions, Restorative Power and auto-recover. They start over the landmarks the save
// Unlocked, and stop as the session unmounts
const worldRestorativePowerStore = useWorldRestorativePowerStore();
const { start: startRestorativePower, stop: stopRestorativePower } = worldRestorativePowerStore;
startRestorativePower(savedState.unlockedLandmarkIds);
onUnmounted(stopRestorativePower);
// The Spiral Abyss's camps, which the enemies fight, and its progress, which the save holds, and its start and stop
// As the session runs
const worldSpiralAbyssStore = useWorldSpiralAbyssStore();
const { abyssCamps, abyssProgressMap } = storeToRefs(worldSpiralAbyssStore);
const { start: startSpiralAbyss, stop: stopSpiralAbyss } = worldSpiralAbyssStore;
// The constellations each character holds and the name of its own Stella Fortuna, which the character screen and the
// Wish read
const worldConstellationsStore = useWorldConstellationsStore();
const { characterIdConstellationsMap } = storeToRefs(worldConstellationsStore);
const { start: startConstellations } = worldConstellationsStore;
startConstellations();
// The roster the player fields, which the combat and every feature that reads the team are started over
const worldPartyStore = useWorldPartyStore();
const { activeCharacterId, characterIdSkillGlyphsMap, characters } = storeToRefs(worldPartyStore);
const { party, start: startParty, stop: stopParty } = worldPartyStore;
startParty({ characterIdConstellationsMap, savedCharacters: savedState.characters, savedParty: savedState.party });
onUnmounted(stopParty);
// The combat of the party, the enemies and the kit's effects, which a defeat places drops among, and whose team's fall
// Is handed to the party-down claims. It starts once the party, the frame and the statues are read
const worldCombatStore = useWorldCombatStore();
const { hudMember, locomotion } = storeToRefs(worldCombatStore);
const {
  chargeParty,
  clearKitEffects,
  coldDamageParty,
  defeatEnemy,
  getMemberMaxHealth,
  kitContext,
  respawnParty,
  start: startCombat,
  strikeParty,
} = worldCombatStore;
startCombat();
// The claims a team's fall is handed to, the trial's and the domain's, and the game over screen when neither takes it
const worldPartyDownStore = useWorldPartyDownStore();
const { stop: stopPartyDown } = worldPartyDownStore;
onUnmounted(stopPartyDown);
// The records the screens read as they open, held after: the character trials' tables among them
const worldRecordsStore = useWorldRecordsStore();
const { isWaitingForRecords, records } = storeToRefs(worldRecordsStore);
const { start: startRecords, stop: stopRecords } = worldRecordsStore;
startRecords();
onUnmounted(stopRecords);
// The character trials: a trial takes the player's roster for its fight, and the claims its first clears make are saved
const worldTrialsStore = useWorldTrialsStore();
const { playerRoster, trialSecondsRemaining } = storeToRefs(worldTrialsStore);
const { start: startTrials, stop: stopTrials } = worldTrialsStore;
startTrials({ characterBody, claimedStageIds: savedState.characterTrialClaimedStageIds });
onUnmounted(stopTrials);
// The rewards each quest's finish pays into the bag, the wallet, the deployed team and the rank, as it finishes
const { grantRewards } = useWorldQuestRewards();
// The bag can offer a dish's Use once its target and effects have loaded.
const { itemIdDishUseMap } = useWorldDishes({ dishes: computed(() => records.value.dishes) });
const { blacksmithPlace, forgeProgress, forgeRecipeMap } = storeToRefs(worldForgeStore);
const worldFriendshipStore = useWorldFriendshipStore();
const { start: startFriendship, stop: stopFriendship } = worldFriendshipStore;
startFriendship();
onUnmounted(stopFriendship);
// The claims a commission makes with the points held, from the handbook's Commissions tab
const { claimKatheryneBonus } = useWorldCommissionClaims({
  commissionDay,
  commissionSlice,
  encounterPoints,
  longTermEncounterPoints,
});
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
// The weapon whose page is open over the bag, and the art of the weapons the bag and Paimon's Bargains list
const worldBagStore = useWorldBagStore();
const { isWeaponShapeRead, openEntryId } = storeToRefs(worldBagStore);
const { openWeapon, start: startBag, stop: stopBag } = worldBagStore;
startBag();
onUnmounted(stopBag);
const worldWeaponArtStore = useWorldWeaponArtStore();
const { weaponIdArtMap } = storeToRefs(worldWeaponArtStore);
const { start: startWeaponArt, stop: stopWeaponArt } = worldWeaponArtStore;
startWeaponArt();
onUnmounted(stopWeaponArt);
// The Spiral Abyss starts over the progress the save holds, and stops as the session unmounts
startSpiralAbyss(savedState.spiralAbyssProgressMap);
onUnmounted(stopSpiralAbyss);
// The doings the world places and the ids the save records of them as done, which each area's exploration counts
const { placedDoings, recordedDoingIds } = useWorldDoings();
// The landmarks the world holds and the ones the player has unlocked, with the first unlock of each paid and the pose a
// Jump lands at, and Mondstadt's Reputation with the rewards the exploration and the finished requests pay into it
const worldMapStore = useWorldMapStore();
const { jumpPose, mapPins, mapZoom, shownLockedLandmarks, subareaLabels, unlockedLandmarks } =
  storeToRefs(worldMapStore);
const { jumpTo, start: startMap, stop: stopMap } = worldMapStore;
startMap(regionDataBaseUrl, savedState.unlockedLandmarkIds, characterBody, savedState.mapPins);
onUnmounted(stopMap);
// The areas the map counts the exploration of, with the doings the save records counted toward them
const { explorationAreas } = useWorldExploration({
  placedDoings,
  recordedDoingIds,
  savedUnlockedLandmarkIds: savedState.unlockedLandmarkIds,
});
// A character's name in the reader's language, read from the game's text by the tables store
const { getCharacterName } = worldTablesStore;
// The world's developer commands, which read and change the state the stores hold, and join the registry while it is
// Mounted; the scene's clock and weather are read through the Windrise scene
useWorldDevHandles({
  body: characterBody,
  devRegistry,
  getCharacterName,
  getGameClock: () => windrise.value?.gameClock,
  getWeather: () => windrise.value?.areaWeather,
  inputTarget: window,
});
// The expeditions out from the Adventurers' Guild, held by their store, which the session stops as it unmounts
const worldExpeditionStore = useWorldExpeditionStore();
const { stop: stopExpeditions } = worldExpeditionStore;
onUnmounted(stopExpeditions);
// The regions the world has loaded, which each region's outcrops are read for as it is entered
const loadedRegionIds = computed(() => [...(windrise.value?.regionDataMap.keys() ?? [])]);
// The ley line outcrops the world draws: a touch starts a blossom's fight, a camp's last enemy reveals it, and F claims
// It with resin, and each region's day is drawn at the daily reset. The outcrop places of each region the world has
// Loaded, by the region's id
const outcropPlacesMap = computed(
  () =>
    new Map(
      Array.from(
        windrise.value?.regionDataMap ?? [],
        ([regionId, { outcropPlaces }]): [RegionId, OutcropPlacement[]] => [regionId, outcropPlaces],
      ),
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
} = useWorldTrounceBlossoms({ emitGrant: () => emit("grant"), enemyKindMap: enemyTables.enemyKindMap, savedState });
const worldDomainsStore = useWorldDomainsStore();
const { start: startDomains, stop: stopDomains } = worldDomainsStore;
const { domainArena, domainCamps, isDomainTreeRaised, unlockedDomainEntrances } = storeToRefs(worldDomainsStore);
startDomains(savedState);
onUnmounted(stopDomains);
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
const sceneRefs = { character, windrise };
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
const worldShortcutWheelStore = useWorldShortcutWheelStore();
const { isShortcutWheelOpen } = storeToRefs(worldShortcutWheelStore);
const { start: startShortcutWheel, stop: stopShortcutWheel } = worldShortcutWheelStore;
startShortcutWheel(inputState);
onUnmounted(stopShortcutWheel);
// Whether the device's main pointer is a finger, which the HUD draws the touch layout for
const isTouch = useMediaQuery("(pointer: coarse)");
// The camera the world is drawn through, whose scene context its canvas hands up as it mounts, and which the session
// Starts at the origin it is drawn from and the pause it lifts
const worldCameraStore = useWorldCameraStore();
const {
  getCamera,
  readCameraPosition,
  setContext: setCameraContext,
  start: startCamera,
  stop: stopCamera,
} = worldCameraStore;
startCamera(origin, checkIsPaused);
onUnmounted(stopCamera);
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
const { leaveTeleport, liftTeleport, placeTeleport, teleportProgress } = useWorldTeleportPlacement({
  character,
  windrise,
});
const worldLoadingScreenStore = useWorldLoadingScreenStore();
const { loadingScreen } = storeToRefs(worldLoadingScreenStore);
const { start: startLoadingScreen, stop: stopLoadingScreen } = worldLoadingScreenStore;
startLoadingScreen();
onUnmounted(stopLoadingScreen);
defineExpose({ jumpTo, readCameraPosition });
// The stores write their own slices of the save, which the sync collects. The slices the composables hold come through
// Here, and so do the systems the save carries as it was read: the Companionship EXP, the realm's placements and
// Plantings, the investigation day and the Traveler's name have no source that changes them yet
useWorldSaveSync({
  emitGrant: () => emit("grant"),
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
      :canvas-dpr
      :catalogue
      :character-body
      :character-id-pack-reader-map
      :create-region-record-worker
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
      :get-water-level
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
      @context="(sceneContext) => setCameraContext(sceneContext)"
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
    <WorldSessionShortcutWheel />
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
      :game-data-base-url
      :game-text
      :gadget-cooldown-seconds="equippedGadget?.cooldownSeconds"
      :input
      :interaction-prompts
      :interface-rects="hudInterfaceRects"
      :is-quick-swap-open
      :is-touch
      :landmarks="unlockedLandmarks"
      :locked-landmarks="shownLockedLandmarks"
      :map-pins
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
        <WorldSessionTip />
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
        <WorldSessionDomainClaim />
        <WorldSessionBagFullHint />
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
          v-model:map-pins="mapPins"
          v-model:metres="mapZoom"
          :camera="mapCamera"
          :catalogue
          :exploration-areas
          :game-data-base-url
          :game-text
          :landmarks="unlockedLandmarks"
          :locked-landmarks="shownLockedLandmarks"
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
        <WorldSessionArchive />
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
        <WorldSessionHandbook />
      </template>
      <template #[ScreenKind.Character]>
        <WorldSessionCharacter :companionship-exp-map="savedState.companionshipExpMap" :is-touch />
      </template>
      <template #[ScreenKind.Inventory]>
        <InventoryScreen
          :artifact-main-affix-curves="statTables.artifactMainAffixCurves"
          :blueprint-map
          :cooking-progress
          :crafting-progress
          :crafting-recipe-map
          :item-id-dish-use-map
          :forge-progress
          :forge-recipe-map
          :game-text
          :gadget-rows
          :get-character-name
          :home-progress
          :initial-category="ItemCategory.Weapon"
          :initial-selected-id="openEntryId"
          :initial-sort="InventorySort.Level"
          :instruction-recipe-map
          :inventory
          :item-rooms
          :material-data-map
          :names="nameText"
          :party
          :wallet
          :weapon-details="bagWeaponDetails"
          :weapon-id-art-map
          @close="closeScreen()"
          @destroy="(destruction) => applyDestruction(destruction)"
          @details="(entryId) => openWeapon(entryId)"
          @update:inventory="(nextInventory) => setInventory(nextInventory)"
          @use="(entryId, count, recipientId) => useBagEntry(entryId, count, recipientId)"
        />
      </template>
      <template #[ScreenKind.Wish]>
        <WorldSessionWish />
      </template>
      <template #[ScreenKind.PaimonsBargains]>
        <WorldSessionShopBargains />
      </template>
      <template v-if="windrise" #[ScreenKind.Time]>
        <WorldSessionTime
          :windrise
          @confirm="(minutes) => {
            if (windrise) windrise.gameClock.minutes = minutes;
          }"
        />
      </template>
      <template #[ScreenKind.Settings]>
        <WorldSessionSettings />
      </template>
      <template #[ScreenKind.PartySetup]>
        <WorldSessionParty :traveler-name="savedState.travelerName" />
      </template>
    </MenuScreen>
    <WorldSessionGameOver />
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
    <WorldSessionReputation />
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
    <WorldSessionExpedition />
    <WorldSessionStatue :get-max-health="getStatueMaxHealth" :get-name="getCharacterName" />
    <WorldSessionDomain />
    <WorldSessionSpiralAbyss />
    <WorldSessionCooking />
    <WorldSessionCrafting :get-character-name />
    <WorldSessionForge />
    <WorldSessionWeapon />
    <MenuPlaceholder
      v-if="isWaitingForRecords || (screenKind === ScreenKind.Weapon && !isWeaponShapeRead)"
      :game-text
      @close="closeScreen()"
    />
    <Transition name="teleport" @after-enter="placeTeleport()" @before-leave="leaveTeleport()">
      <LoadingTeleport
        v-if="jumpPose"
        :game-text
        :is-night="!checkIsDaylight((windrise?.gameClock.minutes ?? 0) / MINUTES_PER_HOUR)"
        :loading-screen
        :progress="teleportProgress"
      />
    </Transition>
  </div>
</template>

<style scoped>
/* The package carries no utility classes, so the screen fills its host with a style of its own */
.world-screen {
  position: relative;
  width: 100%;
  height: 100%;
}

/* A jump's loading screen fades in over the world it leaves, and out over the world it lands in */
.teleport-enter-active {
  transition: opacity v-bind(TELEPORT_FADE_OUT_DURATION) linear;
}

.teleport-leave-active {
  transition: opacity v-bind(TELEPORT_FADE_IN_DURATION) linear;
}

.teleport-enter-from,
.teleport-leave-to {
  opacity: 0;
}

.world-screen :deep(canvas) {
  /* A drag on the world turns the camera, so a touch is never taken for scrolling or zooming the page */
  touch-action: none;
}
</style>
