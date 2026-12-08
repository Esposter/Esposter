<script setup lang="ts">
import type { AttributeLine } from "#src/models/character/AttributeLine";
import type { OutcropPlacement } from "#src/models/leyLine/OutcropPlacement";
import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { ShopPurchase } from "#src/models/shop/ShopPurchase";
import type { ElementalSight } from "#src/models/sight/ElementalSight";
import type { WorldJumpPose } from "#src/models/world/WorldJumpPose";
import type { WorldScreenProps } from "#src/models/world/WorldScreenProps";
import type { WorldTables } from "#src/models/world/WorldTables";
import type { TresCanvasInstance } from "@tresjs/core";

import AchievementScreen from "#src/components/Achievement/Screen/Index.vue";
import BookReaderScreen from "#src/components/Archive/BookReader/Index.vue";
import ArchiveScreen from "#src/components/Archive/Screen/Index.vue";
import CharacterScene from "#src/components/Character/Scene/Index.vue";
import CharacterScreen from "#src/components/Character/Screen/Index.vue";
import CharacterTerms from "#src/components/Character/Terms/Index.vue";
import ProcessingScreen from "#src/components/Cooking/Processing/Index.vue";
import CookingScreen from "#src/components/Cooking/Screen/Index.vue";
import CraftingScreen from "#src/components/Crafting/Screen/Index.vue";
import DialogueTalk from "#src/components/Dialogue/Talk/Index.vue";
import DomainScreen from "#src/components/Domain/Screen/Index.vue";
import ExpeditionLoader from "#src/components/Expedition/Loader/Index.vue";
import FishingScreen from "#src/components/Fishing/Screen/Index.vue";
import ForgeScreen from "#src/components/Forge/Screen/Index.vue";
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
import PaimonsBargainsScreen from "#src/components/PaimonsBargains/Screen/Index.vue";
import PartyScreen from "#src/components/Party/Screen/Index.vue";
import QuestScreen from "#src/components/Quest/Screen/Index.vue";
import ReputationScreen from "#src/components/Reputation/Screen/Index.vue";
import ShopScreen from "#src/components/Shop/Screen/Index.vue";
import SpiralAbyssBenediction from "#src/components/SpiralAbyss/Benediction/Index.vue";
import SpiralAbyssEntryScreen from "#src/components/SpiralAbyss/Entry/Index.vue";
import StatueScreen from "#src/components/Statue/Screen/Index.vue";
import StatueWorshipScreen from "#src/components/Statue/Worship/Index.vue";
import WishScreen from "#src/components/Wish/Screen/Index.vue";
import WorldCharacter from "#src/components/World/Character/Index.vue";
import WorldEffects from "#src/components/World/Effects/Index.vue";
import WorldEnemyNameTags from "#src/components/World/EnemyNameTags/Index.vue";
import WorldFreeCamera from "#src/components/World/FreeCamera/Index.vue";
import WorldMail from "#src/components/World/Mail/Index.vue";
import WorldRealm from "#src/components/World/Realm/Index.vue";
import TipPopup from "#src/components/World/Tip/Index.vue";
import WorldWindrise from "#src/components/World/Windrise/Index.vue";
import { useMenuNavigation } from "#src/composables/useMenuNavigation";
import { useMiningOutcrops } from "#src/composables/useMiningOutcrops";
import { useOwnedResources } from "#src/composables/useOwnedResources";
import { useStoredGenshinSettings } from "#src/composables/useStoredGenshinSettings";
import { useWorldBagUse } from "#src/composables/useWorldBagUse";
import { useWorldCamera } from "#src/composables/useWorldCamera";
import { useWorldCardGame } from "#src/composables/useWorldCardGame";
import { useWorldClock } from "#src/composables/useWorldClock";
import { useWorldCombat } from "#src/composables/useWorldCombat";
import { useWorldCommissionClaims } from "#src/composables/useWorldCommissionClaims";
import { useWorldCommissions } from "#src/composables/useWorldCommissions";
import { useWorldConstellations } from "#src/composables/useWorldConstellations";
import { useWorldDevHandles } from "#src/composables/useWorldDevHandles";
import { useWorldDishes } from "#src/composables/useWorldDishes";
import { useWorldDoings } from "#src/composables/useWorldDoings";
import { useWorldDomains } from "#src/composables/useWorldDomains";
import { useWorldExpeditionRoster } from "#src/composables/useWorldExpeditionRoster";
import { useWorldExploration } from "#src/composables/useWorldExploration";
import { useWorldFishing } from "#src/composables/useWorldFishing";
import { useWorldForging } from "#src/composables/useWorldForging";
import { useWorldFrame } from "#src/composables/useWorldFrame";
import { useWorldGadgets } from "#src/composables/useWorldGadgets";
import { useWorldHomeRealm } from "#src/composables/useWorldHomeRealm";
import { useWorldHudFrame } from "#src/composables/useWorldHudFrame";
import { useWorldHudVisibility } from "#src/composables/useWorldHudVisibility";
import { useWorldInteractables } from "#src/composables/useWorldInteractables";
import { useWorldInteractionDispatch } from "#src/composables/useWorldInteractionDispatch";
import { useWorldOfferings } from "#src/composables/useWorldOfferings";
import { useWorldOutcrops } from "#src/composables/useWorldOutcrops";
import { useWorldPointedLandmark } from "#src/composables/useWorldPointedLandmark";
import { useWorldProfileNamecards } from "#src/composables/useWorldProfileNamecards";
import { useWorldQuestRewards } from "#src/composables/useWorldQuestRewards";
import { useWorldQuestTargets } from "#src/composables/useWorldQuestTargets";
import { useWorldReputationBounty } from "#src/composables/useWorldReputationBounty";
import { useWorldReputationRequest } from "#src/composables/useWorldReputationRequest";
import { useWorldRestorativePower } from "#src/composables/useWorldRestorativePower";
import { useWorldSave } from "#src/composables/useWorldSave";
import { useWorldSaveSync } from "#src/composables/useWorldSaveSync";
import { useWorldScreenBehaviour } from "#src/composables/useWorldScreenBehaviour";
import { useWorldScreenRecords } from "#src/composables/useWorldScreenRecords";
import { useWorldShortcutWheel } from "#src/composables/useWorldShortcutWheel";
import { useWorldShrines } from "#src/composables/useWorldShrines";
import { useWorldSpiralAbyss } from "#src/composables/useWorldSpiralAbyss";
import { useWorldTalks } from "#src/composables/useWorldTalks";
import { useWorldTips } from "#src/composables/useWorldTips";
import { useWorldTrials } from "#src/composables/useWorldTrials";
import { useWorldTrounceBlossoms } from "#src/composables/useWorldTrounceBlossoms";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { computeCraftingCrafters } from "#src/services/crafting/computeCraftingCrafters";
import { createWindowInputTarget } from "#src/services/input/createWindowInputTarget";
import { getBagWeaponDetails } from "#src/services/inventory/getBagWeaponDetails";
import { computeJumpPose } from "#src/services/map/computeJumpPose";
import {
  MAP_REFERENCE_ZOOM_METRES,
  TELEPORT_FADE_IN_DURATION,
  TELEPORT_FADE_OUT_DURATION,
} from "#src/services/map/constants";
import { findAreaAt } from "#src/services/map/findAreaAt";
import { findNearestTeleportWaypoint } from "#src/services/map/findNearestTeleportWaypoint";
import { findRegionIdAt } from "#src/services/map/findRegionIdAt";
import { GENSHIN_SETTINGS_DEFAULTS } from "#src/services/menu/constants";
import { EMPTY_GENSHIN_SAVE } from "#src/services/save/constants";
import { readGenshinSave } from "#src/services/save/readGenshinSave";
import { createTresRenderer } from "#src/services/scene/createTresRenderer";
import { SceneWitnessKey } from "#src/services/scene/SceneWitnessKey";
import { createUnlockItemMap } from "#src/services/shared/createUnlockItemMap";
import { getTeamAntiColdRatio } from "#src/services/sheerCold/getTeamAntiColdRatio";
import { PAIMON_BARGAINS_SHOP_ID } from "#src/services/shop/constants";
import { ABYSS_ENTRANCE_POSITION } from "#src/services/spiralAbyss/constants";
import { getResonatedRegionIds } from "#src/services/statue/getResonatedRegionIds";
import { useWorldAchievementsStore } from "#src/store/achievements";
import { useWorldAdventureRankStore } from "#src/store/adventureRank";
import { useWorldArchiveStore } from "#src/store/archive";
import { useWorldChestsStore } from "#src/store/chests";
import { useWorldCookingStore } from "#src/store/cooking";
import { useWorldFriendshipStore } from "#src/store/friendship";
import { useWorldGroundStore } from "#src/store/ground";
import { useWorldMailStore } from "#src/store/mail";
import { useWorldMapStore } from "#src/store/map";
import { useWorldPartyStore } from "#src/store/party";
import { useWorldPickupsStore } from "#src/store/pickups";
import { useWorldPuzzlesStore } from "#src/store/puzzles";
import { useWorldQuestsStore } from "#src/store/quests";
import { useWorldReputationStore } from "#src/store/reputation";
import { useWorldScreenStore } from "#src/store/screen";
import { useWorldSessionStore } from "#src/store/session";
import { useWorldStatuesStore } from "#src/store/statues";
import { TresCanvas } from "@tresjs/core";
import { useMediaQuery } from "@vueuse/core";
import {
  createGrassTrail,
  createInput,
  createLandmarkCollider,
  GENSHIN_TONE_MAPPING,
  QualityTierSettingsMap,
} from "genshin-engine";
import { CharacterMenuTab, InventorySort, ItemCategory } from "genshin-interface";
import { GAME_CREAM } from "genshin-interface/constants";
import { storeToRefs } from "pinia";
import { Group, PCFShadowMap, Vector3 } from "three";

/* oxlint-disable-next-line no-restricted-imports -- exception: the parity page reaches a published scene's own parts
   with no prop for a host to see */
import { computed, defineAsyncComponent, inject, onUnmounted, shallowRef, useTemplateRef, watch } from "vue";

interface Props extends WorldScreenProps, WorldTables {}

const {
  adventureRankTables,
  artifactMainAffixPools,
  artifactRarityDataMap,
  cameraPose,
  catalogue,
  characterTalentKits,
  craftingBenchPlace,
  devRegistry,
  enemyTables,
  frostbearingTreeLevels,
  frostbearingTreePlaces,
  gameDataBaseUrl,
  gameText,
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
// The card game's session loads when a duel opens, so the world's first screen does not load the game's modules
const GcgSession = defineAsyncComponent(() => import("#src/components/Gcg/Session/Index.vue"));
// The settings the device keeps, read over the host's defaults. The world renders at the quality tier it started with,
// Since its renderer and grass take the tier at setup, so a tier chosen in Settings is kept for the next start
const settingsDefaults = { ...GENSHIN_SETTINGS_DEFAULTS, language, qualityTier };
const settings = useStoredGenshinSettings(settingsDefaults);
// Whether the Time screen's weather control restores the Inazuma storms, which the world starts with lifted
const isStormRestored = shallowRef(false);
const worldQualityTier = settings.value.qualityTier;
const { maxPixelRatio } = QualityTierSettingsMap[worldQualityTier];
// The canvas's pixel ratio, held as one value so the canvas keeps its prop identity across the root's renders
const canvasDpr: [number, number] = [1, maxPixelRatio];
// The world on its own canvas: the camera circling Windrise's oak, and the scene it looks at. It is ready once the
// Scene has the ground and the landmarks of its first view, which keep loading while the world is paused. A world that
// Cannot start, where neither WebGPU nor WebGL 2 is available, is ready all the same, so a host waiting on it moves on
const canvas = useTemplateRef<TresCanvasInstance>("canvas");
const windrise = useTemplateRef<InstanceType<typeof WorldWindrise>>("windrise");
// The bends the character leaves as it walks through the grass, written by the character and read by the grass
const grassTrail = createGrassTrail();
// A witness render's tools set the camera themselves, which the controls would move off the pose they set
const witness = inject(SceneWitnessKey, null);
// The keys, pointer and gamepad, read once a frame ahead of everything the frame moves, which reads the same state
const { own } = useOwnedResources();
const input = own(createInput(createWindowInputTarget(window)));
const inputState = input.readInput(0);
// What is open over the world, one screen at a time, and what it does to the world under it
const worldScreenStore = useWorldScreenStore();
const { screenKind } = storeToRefs(worldScreenStore);
const { closeScreen } = worldScreenStore;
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
const { achievementData, achievementProgressMap } = storeToRefs(worldAchievementsStore);
startAchievements(savedState.achievementProgressMap);
onUnmounted(stopAchievements);
// The cooking recipes, the processing recipes and the cooks' talents, read as the world starts, with the progress the
// Save holds. They start before the save watches them, as the chests do
const worldCookingStore = useWorldCookingStore();
const { start: startCooking, stop: stopCooking } = worldCookingStore;
// The cooking recipes and the stove's place as the world starts. A used stove opens the cooking screen on a recipe,
// Which is held here while the screen is open
const { cookingProgress, cookingRecipe, instructionRecipeMap, openCookingRecipes, processingJobs } =
  storeToRefs(worldCookingStore);
startCooking({ cookingProgress: savedState.cookingProgress, processingJobs: savedState.processingJobs });
onUnmounted(stopCooking);
const {
  applyDestruction,
  bossDefeatMap,
  chooseTravelerBirthday,
  clearedCamps,
  clearedDomainIds,
  craftedCountMap,
  craftingProgress,
  enemyRespawnMap,
  forgeProgress,
  forgetBossDefeat,
  homeProgress,
  namecardItemId,
  offeringProgressMap,
  queuedTipIds,
  setBossDefeatAt,
  setEnemyRespawnAt,
  setNamecardItemId,
  shownTipIds,
  travelerBirthday,
  wishHistory,
  wishPityMap,
} = useWorldSave({ emitGrant: () => emit("grant"), savedState });
// The tips the world shows, each once per save, in the order the quests that trigger them finish
const { closeTip, showingTip, tipText } = useWorldTips({ loadTipTables, queuedTipIds, shownTipIds });
// The copies of each character the player holds, from the save's counts and as the wish screen grants them
const characterCopyCountMap = shallowRef<ReadonlyMap<number, number>>(savedState.characterCopyCountMap);
// The carried quests, read as the world starts with their words in the reader's language, and how far each has come
const worldQuestsStore = useWorldQuestsStore();
const {
  finishedMainQuestIds,
  questChapters,
  questProgressMap,
  quests,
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
const {
  castView,
  checkIsFishingPoint,
  closeFishing,
  fishingCatchAts,
  fishingPointPlaces,
  fishingProps,
  fishingScene,
  isFishingOpen,
  openFishingPoint,
  stepFishing,
} = useWorldFishing({
  getRegionIds: () => [...(windrise.value?.regionDataMap.keys() ?? [])],
  random: () => kitContext.random(),
  savedFishingCatchAts: savedState.fishingCatchAts,
});
// The Adventure EXP the session holds live, and the rank and the World Level the camps spawn at from it and the main
// Quests
const worldAdventureRankStore = useWorldAdventureRankStore();
const {
  adventureExp,
  adventureExpProgress,
  adventureRankRewardsClaimed,
  completedMainQuestIds,
  isWorldLevelAdjustable,
  rank,
  worldLevel,
  worldLevelAdjustment,
} = storeToRefs(worldAdventureRankStore);
const {
  gainWorldAdventureExp,
  start: startAdventureRank,
  stop: stopAdventureRank,
  toggleWorldLevel,
} = worldAdventureRankStore;
startAdventureRank(adventureRankTables, {
  adventureExp: savedState.adventureExp,
  adventureRankRewardsClaimed: savedState.adventureRankRewardsClaimed,
  worldLevelAdjustment: savedState.worldLevelAdjustment,
});
onUnmounted(stopAdventureRank);
// The Mondstadt Reputation the player holds, which the exploration thresholds a statue's unlock crosses raise
const worldReputationStore = useWorldReputationStore();
const { reputation, reputationCity, reputationFunctionTextIds, requestClaimedAts } = storeToRefs(worldReputationStore);
const { start: startReputation, stop: stopReputation } = worldReputationStore;
startReputation({ reputation: savedState.reputation, requestClaimedAts: savedState.reputationRequestClaimedAts });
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
// The Archive's entries and volume the screen shows
const { archiveData, archiveKillsMap, archiveProgressMap, bookReading } = storeToRefs(worldArchiveStore);
const { readBook } = worldArchiveStore;
// The screen open over the world sets what the pointer and the keys do, and the cursor Left Alt shows over it
const { screenBehaviour, showCursor } = useWorldScreenBehaviour({ closeFishing, input });
// The world's root, which a menu's controls are walked within, so the pad's focus never leaves the menu over the world
const worldScreen = useTemplateRef("worldScreen");
const { stepMenuNavigation } = useMenuNavigation({ inputState, root: worldScreen });
// The world's origin, owned here so the cameras read the ground through it before the floating origin shifts it
const origin = new Vector3();
// The Serenitea Pot on the open world and the realm the player goes into from it
const { homePotPoint, homeRealmVisit, placeUsedGadget, teleport, toggleHomeRealm } = useWorldHomeRealm();
// The world's one ground, which everything in the world stands on
const worldGroundStore = useWorldGroundStore();
const { getGroundHeight, start: startGround, stop: stopGround } = worldGroundStore;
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
const elementalSight: ElementalSight = { isOn: false, origin: { x: 0, z: 0 }, spreadSeconds: 0 };
// The mailbox, read as the world starts with the Traveler's birthday mail due and the expired mails gone, and claimed
// As the Mail screen claims them into the bag and wallet
const worldMailStore = useWorldMailStore();
const { mailData, mails } = storeToRefs(worldMailStore);
const { start: startMail, stop: stopMail } = worldMailStore;
startMail(savedState.mails, savedState.travelerBirthday);
onUnmounted(stopMail);
// The drops and the gathering points the character picks up, taken into the bag or the wallet
const worldPickupsStore = useWorldPickupsStore();
const { bagFullHint } = storeToRefs(worldPickupsStore);
const { start: startPickups, stop: stopPickups, strikeGatheringOres } = worldPickupsStore;
startPickups();
onUnmounted(stopPickups);
// The Elemental Monuments of Mondstadt, the Seelies, the Time Trial Challenges and the Shrines of Depths, each lit,
// Led, started or opened by the player, and each settled or solved where the save names it, with the chests they spawn
const worldPuzzlesStore = useWorldPuzzlesStore();
const { puzzleSeelies, settledSeelieIds, solvedPuzzleIds } = storeToRefs(worldPuzzlesStore);
const { start: startPuzzles, stop: stopPuzzles, strikeWorldPuzzles } = worldPuzzlesStore;
startPuzzles({
  monumentPlaces,
  savedSettledSeelieIds: savedState.settledSeelieIds,
  savedSolvedPuzzleIds: savedState.solvedPuzzleIds,
  seelies,
  shrinePlaces,
  timeTrialPlaces,
});
onUnmounted(stopPuzzles);
// Each shut shrine is offered beneath its point while the bag holds a key of its region, and opened with that key
const { openShrineById, shrineInteractables } = useWorldShrines({ shrineKeySources });
const { campLockSources, openedChestIds } = storeToRefs(worldChestsStore);
// The gadget equipped to the quick-use slot, which Z uses once its cooldown group is ready
const { equippedGadget, gadgetRows, getEquippedGadgetCooldown, isQuickSwapOpen, stepQuickUse } = useWorldGadgets({
  getRegionChestPlaces: (regionId) => windrise.value?.regionChestMap.get(regionId) ?? [],
  getRegionIdAt: (position) => findRegionIdAt(catalogue, position.x, position.z),
  getRegionPuzzlePlaces: (regionId) => windrise.value?.regionPuzzlePlaceMap.get(regionId) ?? [],
  openedChestIds,
  settledSeelieIds,
});
// The Oculi not found, those near the camera and the one the body touches, with the levels the statues have reached
const {
  foundOculusIds,
  nearOculusPlaces,
  regionStatueProgressMap,
  staminaMaximum,
  unfoundOculusPlaces,
  worshipLevels,
  worshipRegionId,
} = storeToRefs(worldStatuesStore);
const { claimWorship, getRegionProgress, getWorshipItemName, offerWorship } = worldStatuesStore;
// The offerings the loaded regions stand in the world, each offered to from its point, whose levels are read from the
// Game's table as it is offered to, and whose rewards the bag has no room for drop at the offering
const offeringLandmarks = computed(() =>
  [...(windrise.value?.regionDataMap.values() ?? [])].flatMap(({ landmarks }) =>
    landmarks.flatMap((landmark) => (landmark.kind === LandmarkKind.Offering ? [landmark] : [])),
  ),
);
const { offeringInteractables, offerOffering } = useWorldOfferings({ offeringLandmarks, offeringProgressMap });
// The Traveler's resonated regions, Restorative Power and auto-recover, and the element and bonuses they give it
const {
  autoRecoverSetting,
  resonatedRegionIds,
  restorativePower,
  stepAutoRecover,
  travelerBonusLines,
  travelerElement,
} = useWorldRestorativePower({ unlockedLandmarkIds: savedState.unlockedLandmarkIds });
// The bonus lines the Spiral Abyss's chamber gives the whole party, held here as the combat and the chamber both read
// Them
const abyssBonusLines = shallowRef<AttributeLine[]>([]);
// The constellations each character holds and the name of its own Stella Fortuna, which the character screen and the
// Wish read
const { characterIdConstellationsMap, characterIdStellaFortunaNameTextIdMap } = useWorldConstellations();
// The roster the player fields, which the combat and every feature that reads the team are started over
const worldPartyStore = useWorldPartyStore();
const { activeCharacterId, characterIdSkillGlyphsMap, characters, deployedCharacterIds } = storeToRefs(worldPartyStore);
const { party, start: startParty, stop: stopParty } = worldPartyStore;
startParty({
  characterDataMap: statTables.characterDataMap,
  characterIdConstellationsMap,
  savedCharacters: savedState.characters,
  savedParty: savedState.party,
  startingCharacterIdKitMap,
});
onUnmounted(stopParty);
// The combat of the party, the enemies and the kit's effects, which a defeat places drops among and a team's fall
// Revives
const {
  chargeParty,
  clearKitEffects,
  coldDamageParty,
  defeatEnemy,
  getMemberMaxHealth,
  hudMember,
  kitContext,
  locomotion,
  respawnParty,
  reviveFallenParty,
  strikeParty,
} = useWorldCombat({
  enemyTables,
  onPartyDown: () => {
    // A trial's fall ends the trial, which gives the player's roster back in place of the fallen one, so nothing
    // Revives
    if (trialArena.value) {
      const returnPose = stepTrial({ deltaMilliseconds: 0, isPartyDown: true, isPlaying: false });
      if (returnPose) jumpTo(returnPose);
      return;
    }
    // A domain's challenge ends in the party's fall: the team revives, and the leave to the entrance comes after the
    // Revive's jump to the nearest waypoint, so the entrance is where the player lands
    if (!domainArena.value) {
      screenKind.value = ScreenKind.GameOver;
      return;
    }
    reviveFallenParty();
    stepDomainChallenge({ deltaMilliseconds: 0, isPartyDown: true, isPlaying: false });
  },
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
// The records the screens read as they open, held after: the character trials' tables among them
const records = useWorldScreenRecords({ gameDataBaseUrl });
// The character trials: a trial takes the player's roster for its fight, and the claims its first clears make are saved
const { openTrial, playerRoster, stepTrial, trialArena, trialClaimedStageIds, trials, trialSecondsRemaining } =
  useWorldTrials({
    characterBody,
    characterDataMap: statTables.characterDataMap,
    claimedStageIds: savedState.characterTrialClaimedStageIds,
    trialTables: computed(() => records.characterTrials),
  });
// The rewards each quest's finish pays into the bag, the wallet, the deployed team and the rank, as it finishes
const { grantRewards } = useWorldQuestRewards({
  characterExpToNext: statTables.characterExpToNext,
  getMaxLevel: (character) =>
    statTables.characterDataMap.get(character.id)?.ascensionPhases[character.ascension]?.maxLevel ?? 0,
});
// The dishes' uses, read as the bag opens. A food the bag uses is eaten by the character on the field, through its use
const { itemIdDishUseMap } = useWorldDishes({ dishes: computed(() => records.dishes) });
const {
  blacksmithPlace,
  forgeAmount,
  forgeDefinitions,
  forgeNow,
  forgeRecipeId,
  forgeRecipeMap,
  forgeRecipes,
  forgeTab,
  forgeWeapons,
} = useWorldForging({ forgeRecipeRecord: computed(() => records.forgeRecipes) });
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
const blueprintMap = computed(() => createUnlockItemMap(records.homeBlueprints ?? []));
const craftingRecipeMap = computed(() => createUnlockItemMap(records.craftingRecipes ?? []));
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
const {
  beginTalk,
  endTalk,
  gcgGameId,
  getTalkDuelGameId,
  residentInteractables,
  talk,
  talkDuelGameId,
  talkMap,
  talkOffers,
  talkTextMap,
} = useWorldTalks({
  getCardGameExp: () => cardGameExp.value,
  getResidents,
  getResidentSpot: (residentId) => windrise.value?.residentSpots.get(residentId),
});
const shopId = shallowRef(0);
const shopPurchases = shallowRef<ShopPurchase[]>(savedState.shopPurchases);
// The Spiral Abyss on the world: its entry, its chambers in the arena beside the entrance, and the Benediction a
// Corridor chamber offers
const {
  abyssBlessing,
  abyssCamps,
  abyssChoiceChamberIndex,
  abyssChoiceFloorIndex,
  abyssChoices,
  abyssFloorsOffered,
  abyssProgressMap,
  chooseAbyssBenediction,
  enterAbyssChamber,
  openAbyssEntrance,
  stepAbyss,
} = useWorldSpiralAbyss({
  areaId: findAreaAt(catalogue, ABYSS_ENTRANCE_POSITION.x, ABYSS_ENTRANCE_POSITION.z)?.id ?? "",
  bonusLines: abyssBonusLines,
  savedProgressMap: savedState.spiralAbyssProgressMap,
});
const reputationLevel = shallowRef(reputation.value.level);
// The doings the world places and the ids the save records of them as done, which each area's exploration counts
const { placedDoings, recordedDoingIds } = useWorldDoings({ clearedCamps, monumentPlaces, timeTrialPlaces });
// The landmarks the world holds and the ones the player has unlocked, with the first unlock of each paid and the pose a
// Jump lands at, and Mondstadt's Reputation with the rewards the exploration and the finished requests pay into it
const worldMapStore = useWorldMapStore();
const { jumpLandmarks, jumpPose, subareaLabels, unlockedLandmarkIds, unlockedLandmarks } = storeToRefs(worldMapStore);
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
// The Mondstadt bounty the keeper offers from the level its bounties unlock at, and its claim once the taken one's
// Target is defeated. A bounty's offer stands ahead of her request, which waits until the bounty is claimed
const { bountyCamps, bountyClaimedAts, bountyHunt, bountyTrailEnds, claimBounty, reputationBountyOffer, takeBounty } =
  useWorldReputationBounty({
    random: () => kitContext.random(),
    savedBountyClaimedAts: savedState.reputationBountyClaimedAts,
    savedBountyHunt: savedState.reputationBountyHunt,
  });
const { acceptReputationOffer, drawReputationOffer, reputationOfferTitle } = useWorldReputationRequest({
  bountyHunt,
  claimBounty,
  reputationBountyOffer,
  takeBounty,
});
watch(unlockedLandmarkIds, (landmarkIds) => {
  resonatedRegionIds.value = getResonatedRegionIds(landmarkIds);
});
// A character's name in the reader's language, read from the game's text by its data's name
const getCharacterName = (characterId: number) =>
  nameText[statTables.characterDataMap.get(characterId)?.nameTextId ?? ""] || "";
// A character's level in the roster the player holds, which the Blessing's member cards show
const getCharacterLevel = (characterId: number) => characters.value.find(({ id }) => id === characterId)?.level;
// The world's developer commands, which read and change the state this session holds, and join the registry while it is
// Mounted; the scene's clock and weather are read through the Windrise scene
const { stepHolds } = useWorldDevHandles({
  body: characterBody,
  catalogue,
  devRegistry,
  getCharacterName,
  getGameClock: () => windrise.value?.gameClock,
  getInventory: () => inventory.value,
  getKills: () => archiveKillsMap.value,
  getLandmarks: () => jumpLandmarks.value,
  getQuestProgressMap: () => questProgressMap.value,
  getQuests: () => quests.value,
  getScreenKind: () => screenKind.value,
  getWallet: () => wallet.value,
  getWeather: () => windrise.value?.areaWeather,
  inputTarget: window,
  itemTables: { gameText, materialDataMap, nameText },
  jumpTo,
  party,
});
// The expeditions out from the Adventurers' Guild and the roster the expedition picker lists
const { characterPassiveGroupIdMap, downCharacterIds, expeditionCharacters, expeditions } = useWorldExpeditionRoster({
  characterTalentKits,
  getCharacterName,
});
// The artifact tables the Mystic Offering rolls its strongbox's artifact from, the same ones the chests draw from
const craftingArtifactDropTables = { artifactMainAffixPools, artifactRarityDataMap, reliquarySets };
// The party's crafters, each named by the game's text, and the one on the field, who is picked as the bench opens
const crafting = computed(() =>
  computeCraftingCrafters(deployedCharacterIds.value, activeCharacterId.value, getCharacterName),
);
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
const { minedOutcrops, refreshMiningOutcrops, standingMiningOutcrops, strikeMiningOutcrops } = useMiningOutcrops({
  regionIds: loadedRegionIds,
  savedMinedOutcrops: savedState.minedOutcrops,
});
const {
  chooseOutcropClaim,
  claimPrompt,
  closeOutcropClaim,
  drawDayOutcrops,
  openOutcropClaim,
  outcropCamps,
  outcropInteractables,
  restoreOutcropClaim,
  touchOutcropsNear,
} = useWorldOutcrops({ enemyMap: kitContext.enemyMap, placesMap: outcropPlacesMap, regionCityIds });
// The Trounce Blossoms a defeated normal boss leaves, claimed at its place by F for the Original Resin its claim costs
const {
  chooseTrounceBlossomClaim,
  claimPrompt: trounceClaimPrompt,
  closeTrounceBlossomClaim,
  forgetTrounceBlossom,
  lastTeleportAts,
  openTrounceBlossomClaim,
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
  openDomain,
  openDomainTreeClaim,
  stepDomainChallenge,
  unlockedDomainEntrances,
} = useWorldDomains({
  clearedDomainIds,
  domainChallengeLevels: computed(() => records.domainChallengeLevels ?? {}),
  kitEffectState: kitContext.kitEffectState,
  random: () => kitContext.random(),
});
// The enemies in the world are the ley line outcrops' fighting camps, the domain challenge's camp and the taken
// Bounty's camp
const fightingCamps = computed(() => [
  ...outcropCamps.value,
  ...domainCamps.value,
  ...abyssCamps.value,
  ...bountyCamps.value,
]);
// What using the interactable the player is prompted on does, joined from the features that act on it
const { dispatchInteraction } = useWorldInteractionDispatch({
  characterBody,
  checkIsFishingPoint,
  claimKatheryneBonus,
  drawReputationOffer,
  forgeNow,
  frostbearingTreeLevels,
  frostbearingTreePlaces,
  getGameClockMinutes: () => windrise.value?.gameClock.minutes,
  getResidents,
  getTalkDuelGameId,
  grantRewards,
  offeringLandmarks,
  offeringProgressMap,
  offerOffering,
  openAbyssEntrance,
  openDomain,
  openDomainTreeClaim,
  openFishingPoint,
  openOutcropClaim,
  openShrineById,
  openTrounceBlossomClaim,
  random: () => kitContext.random(),
  reputationLevel,
  shopId,
  talk,
  talkDuelGameId,
  talkMap,
  toggleHomeRealm,
  trounceBlossoms,
  unlockedDomainEntrances,
});
// What the character can act on in the world: each drop, named by its item, each resident of the regions in reach
// Whose talk the world holds, named by its text, each locked jump landmark, a domain entrance among them, which it
// Resonates with, and the Crafting bench, named by its title. Each stands on the ground beneath its point
// The prompts beside the character, joined from every source that offers one
const { interactables, interactionPrompts, pressInteractable, readInteraction } = useWorldInteractables({
  blacksmithPlace,
  characterBody,
  craftingBenchPlace,
  domainArena,
  fishingPointPlaces,
  frostbearingTreePlaces,
  homePotPoint,
  homeRealmVisit,
  input,
  isDomainTreeRaised,
  isFishingOpen,
  offeringInteractables,
  outcropInteractables,
  residentInteractables,
  shrineInteractables,
  trounceBlossomInteractables,
  unlockedDomainEntrances,
});
const character = useTemplateRef("character");
// Entering combat returns the camera to its default distance, keeping the look it has
events.on("enterCombat", () => character.value?.returnToDefaultDistance());
// Whether the world is paused, read as the HUD's visibility and the frame step
const checkIsPaused = () => isPaused;
// Whether the HUD is hidden, and drawn over the world
const { isHudHidden, isHudShown } = useWorldHudVisibility({
  checkIsCameraHeld: () => cameraPose !== undefined,
  checkIsPaused,
  checkIsWitnessed: () => witness !== null,
  screenBehaviour,
});
const {
  closeShortcutWheel,
  isShortcutWheelOpen,
  shortcutWheelDirectionCount,
  shortcutWheelPickedIndex,
  stepShortcutWheel,
} = useWorldShortcutWheel();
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
  getStamina: () => character.value?.stamina.value ?? staminaMaximum.value,
  origin,
  staminaMaximum,
});
// The zoom the open map is at, in metres across its width, which the map's slider and wheel change and the world keeps
// From one opening of the map to the next
const mapZoom = shallowRef(MAP_REFERENCE_ZOOM_METRES);
// The frame run before each draw, which reads the input and steps each feature that moves on its own
const { stepFrame } = useWorldFrame({
  abyssChoices,
  characterBody,
  checkIsPaused,
  closeShortcutWheel,
  dispatchInteraction,
  domainClaimOffers,
  drawDayOutcrops,
  elementalSight,
  getEquippedGadgetCooldown,
  getMemberMaxHealth,
  hudFrame,
  input,
  inputState,
  interactionPrompts,
  isHudHidden,
  kitContext,
  party,
  placeUsedGadget,
  readInteraction,
  refreshMiningOutcrops,
  showCursor,
  stepAbyss,
  stepAutoRecover,
  stepDomainChallenge,
  stepFishing,
  stepMenuNavigation,
  stepQuickUse,
  stepShortcutWheel,
  stepTrial,
  touchOutcropsNear,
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
const { questDistanceMap, questMark } = useWorldQuestTargets({ mapCamera, windrise });
// The character is placed as the teleport's fade covers the view, and the fade lifts only once the regions the camera
// Stands in have settled there, so the character is not seen over ground still being read. A read that fails settles
// Too, so a failed read lifts the fade rather than holding it
let placedTeleportPose: undefined | WorldJumpPose;
const placeTeleport = () => {
  if (!jumpPose.value || jumpPose.value === placedTeleportPose) return;
  placedTeleportPose = jumpPose.value;
  character.value?.place(placedTeleportPose);
};
const liftTeleport = () => {
  if (!placedTeleportPose) return;
  // A jump set over the held one is placed as well, and the fade holds for the ground it lands on
  if (jumpPose.value !== placedTeleportPose) {
    placeTeleport();
    return;
  }
  if (!(windrise.value?.isRegionDataSettled ?? true)) return;
  placedTeleportPose = undefined;
  jumpPose.value = undefined;
};
defineExpose({ jumpTo, readCameraPosition });
// The Companionship EXP, the day's commissions, the statues, the solved puzzles, the realm's placements and the
// Traveler's name no source changes yet, so they are carried as they were saved
useWorldSaveSync({
  emitSave: (newSave) => emit("save", newSave),
  getSaveState: () => ({
    achievementProgressMap: achievementProgressMap.value,
    adventureExp: adventureExp.value,
    adventureRankRewardsClaimed: adventureRankRewardsClaimed.value,
    archiveKillsMap: archiveKillsMap.value,
    archiveProgressMap: archiveProgressMap.value,
    bossDefeatMap: bossDefeatMap.value,
    cardGameExp: cardGameExp.value,
    cardGameRewardedGameIds: cardGameRewardedGameIds.value,
    characterCopyCountMap: characterCopyCountMap.value,
    characters: playerRoster.value?.characters ?? characters.value,
    characterTrialClaimedStageIds: trialClaimedStageIds.value,
    clearedCamps: clearedCamps.value,
    clearedDomainIds: clearedDomainIds.value,
    commissionDay: commissionDay.value,
    companionshipExpMap: savedState.companionshipExpMap,
    cookingProgress: cookingProgress.value,
    craftedCountMap: craftedCountMap.value,
    craftingProgress: craftingProgress.value,
    encounterPoints: encounterPoints.value,
    enemyRespawnMap: enemyRespawnMap.value,
    fishingCatchAts: fishingCatchAts.value,
    forgeLearnedRecipeIds: forgeProgress.value.learnedRecipeIds,
    foundOculusIds: foundOculusIds.value,
    homePlacements: savedState.homePlacements,
    homePlantings: savedState.homePlantings,
    homeProgress: homeProgress.value,
    inventory: inventory.value,
    investigationDay: savedState.investigationDay,
    lastTeleportAts: lastTeleportAts.value,
    longTermEncounterPoints: longTermEncounterPoints.value,
    mails: mails.value,
    minedOutcrops: minedOutcrops.value,
    namecardItemId: namecardItemId.value,
    offeringProgressMap: offeringProgressMap.value,
    openedChestIds: openedChestIds.value,
    party: playerRoster.value?.party ?? party,
    processingJobs: processingJobs.value,
    quests: questProgressMap.value,
    queuedTipIds: queuedTipIds.value,
    regionStatueProgressMap: regionStatueProgressMap.value,
    reputation: reputation.value,
    reputationBountyClaimedAts: bountyClaimedAts.value,
    reputationBountyHunt: bountyHunt.value,
    reputationRequestClaimedAts: requestClaimedAts.value,
    settledSeelieIds: settledSeelieIds.value,
    shopPurchases: shopPurchases.value,
    shownTipIds: shownTipIds.value,
    solvedPuzzleIds: solvedPuzzleIds.value,
    spiralAbyssProgressMap: abyssProgressMap.value,
    travelerBirthday: travelerBirthday.value,
    travelerName: savedState.travelerName,
    trounceBlossoms: trounceBlossoms.value,
    unlockedLandmarkIds: unlockedLandmarkIds.value,
    wallet: wallet.value,
    wishHistory: wishHistory.value,
    wishPityMap: wishPityMap.value,
    worldLevelAdjustment: worldLevelAdjustment.value,
  }),
});
</script>

<template>
  <div ref="worldScreen" class="world-screen">
    <TresCanvas
      ref="canvas"
      :dpr="canvasDpr"
      :renderer="createTresRenderer"
      :render-mode="isPaused ? 'manual' : 'always'"
      :tone-mapping="GENSHIN_TONE_MAPPING"
      shadows
      :shadow-map-type="PCFShadowMap"
      @before-loop="(context) => {
        stepFrame(context);
        stepHolds(context.delta);
      }"
      @loop="liftTeleport()"
      @error="onReady()"
    >
      <TresPerspectiveCamera
        v-if="cameraPose && cameraRotation"
        :far="2000"
        :fov="cameraPose.fov"
        :position="cameraPose.position"
        :rotation="cameraRotation"
      />
      <template v-else>
        <TresPerspectiveCamera :far="2000" :fov="45" :look-at="[0, 14, 0]" :position="[62, 26, 58]" />
        <!-- The character walks the world with the camera behind it, held under any screen but the world, as a
          menu, photo mode or a talk holds it. Photo mode's camera orbits the held character, and under the tuning
          panel it flies free from where the orbit left it -->
        <WorldCharacter
          v-if="!witness && locomotion"
          ref="character"
          :body="characterBody"
          :get-ground-height
          :grass-trail
          :input-state
          :is-held="screenKind !== ScreenKind.World"
          :is-move-held="isShortcutWheelOpen"
          :is-orbiting="screenKind === ScreenKind.PhotoMode && !isTuning"
          :kit-context
          :landmark-collider
          :locomotion
          :origin
          :water-level="windriseData.water.level"
          @clear-kit-effects="clearKitEffects()"
          @drown="respawnParty()"
          @strike-ore="(body, hit) => {
            strikeGatheringOres(body, hit, kitContext.random);
            strikeMiningOutcrops(body, hit, kitContext.random);
          }"
          @strike-puzzle="(body, hit) => strikeWorldPuzzles(body, hit)"
          @trigger-health-change="(change) => events.emit('partyHealthChanged', change)"
          @trigger-reaction="(enemy, reactions) => events.emit('reactionTriggered', enemy, reactions)"
        />
        <WorldFreeCamera
          v-if="!witness && screenKind === ScreenKind.PhotoMode && isTuning"
          :get-ground-height
          :input-state
          :is-held="screenBehaviour.isHeld"
          :origin
          :water-level="windriseData.water.level"
        />
      </template>
      <WorldWindrise
        v-if="!homeRealmVisit"
        ref="windrise"
        :last-teleport-ats
        :trounce-blossoms
        :mining-outcrop-places="standingMiningOutcrops"
        :oculus-places="unfoundOculusPlaces"
        :active-character-id
        :catalogue
        :character-body="cameraPose || witness || !locomotion ? undefined : characterBody"
        :character-locomotion="locomotion"
        :get-phase
        :get-max-health
        :get-anti-cold-ratio
        :character-id-pack-reader-map
        :create-terrain-worker
        :dev-registry
        :kit-effect-state="kitContext.kitEffectState"
        :elemental-sight
        :enemy-map="kitContext.enemyMap"
        :enemy-respawn-map
        :boss-defeat-map
        :enemy-tables
        :grass-trail
        :game-data-base-url
        :get-ground-height
        :get-world-now
        :held-minutes
        :is-held="screenBehaviour.isHeld"
        :interactables
        :outcrop-camps="fightingCamps"
        :is-paused
        :is-storm-restored
        :landmark-collider
        :origin
        :quality-tier="worldQualityTier"
        :quest-clue-target-ids="questTargetIds"
        :quest-target-id
        :region-data-base-url
        :scene-export-base-url
        :frostbearing-tree-places
        :bounty-trail-ends
        :seelies="puzzleSeelies"
        :fishing-props
        :fishing-scene
        :wildlife-list="kitContext.wildlifeList"
        :windrise-data
        :world-level
        :world-level-rows="adventureRankTables.worldLevelRows"
        @charge="chargeParty()"
        @clear-camp="(camp) => events.emit('clearCamp', camp)"
        @camp-locks="(locks) => (campLockSources = locks)"
        @defeat="(enemy, enemyDrops) => defeatEnemy(enemy, enemyDrops)"
        @enter-combat="events.emit('enterCombat')"
        @leave-combat="events.emit('leaveCombat')"
        @shield-break="(enemy) => events.emit('shieldBreak', enemy)"
        @ready="onReady()"
        @respawn="(spawnKey) => {
          forgetTrounceBlossom(spawnKey);
          forgetBossDefeat(spawnKey);
        }"
        @save-boss-defeat="(spawnKey, defeatedAt) => setBossDefeatAt(spawnKey, defeatedAt)"
        @save-respawn="(spawnKey, respawnAt) => setEnemyRespawnAt(spawnKey, respawnAt)"
        @sheer-cold="(value) => (hudFrame.sheerCold = value)"
        @cold-damage="(damage) => coldDamageParty(damage)"
        @strike="(enemy, taunt) => strikeParty(enemy, taunt)"
      />
      <WorldRealm v-else />
    </TresCanvas>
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
      @open-menu="screenKind = ScreenKind.PaimonMenu"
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
        <AchievementScreen
          :achievements="achievementData.achievements"
          :categories="achievementData.categories"
          :game-text
          :progress-map="achievementProgressMap"
          :text-map="achievementData.textMap"
          @close="closeScreen()"
        />
      </template>
      <template v-if="archiveData" #[ScreenKind.Archive]>
        <BookReaderScreen
          v-if="bookReading"
          :body="bookReading.body"
          :game-text
          :title="bookReading.title"
          @close="bookReading = undefined"
        />
        <ArchiveScreen
          v-else
          :game-text
          :kills-map="archiveKillsMap"
          :progress-map="archiveProgressMap"
          :section-entries-map="archiveData.sectionEntriesMap"
          :text-map="archiveData.textMap"
          :weapon-data-map="statTables.weaponDataMap"
          @close="closeScreen()"
          @read-book="(entryId) => readBook(entryId)"
        />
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
        <WishScreen
          v-if="records.wishSchedule && records.characterTrials"
          v-model:character-copy-count-map="characterCopyCountMap"
          v-model:characters="characters"
          v-model:pity-map="wishPityMap"
          v-model:wish-history="wishHistory"
          v-model:wallet="wallet"
          :game-text
          :inventory
          :item-rooms
          :name-text
          :stat-tables
          :get-world-now
          :now="worldNow"
          :wish-schedule="records.wishSchedule"
          :character-id-stella-fortuna-name-text-id-map
          :trials
          @close="closeScreen()"
          @start-trial="(trial) => openTrial(trial)"
          @update:inventory="(nextInventory) => setInventory(nextInventory)"
        />
      </template>
      <template #[ScreenKind.PaimonsBargains]>
        <PaimonsBargainsScreen
          v-if="records.shopIdShopGoodMap && records.paimonsBargainsRotation"
          v-model:characters="characters"
          v-model:purchases="shopPurchases"
          :adventure-rank="rank"
          :character-data-map="statTables.characterDataMap"
          :game-text
          :get-world-now
          :goods="records.shopIdShopGoodMap?.get(PAIMON_BARGAINS_SHOP_ID) ?? []"
          :inventory
          :item-rooms
          :material-data-map
          :name-text
          :now="worldNow"
          :rotation="records.paimonsBargainsRotation"
          :wallet
          :weapon-data-map="statTables.weaponDataMap"
          @close="closeScreen()"
          @update:inventory="(nextInventory) => setInventory(nextInventory)"
          @update:wallet="(nextWallet) => setWallet(nextWallet)"
        />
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
        <PartyScreen
          :character-data-map="statTables.characterDataMap"
          :character-id-pack-reader-map
          :characters
          :game-text
          :name-text
          :party
          :traveler-name="savedState.travelerName"
          @close="closeScreen()"
        />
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
    <ReputationScreen
      v-if="screenKind === ScreenKind.Reputation && reputationCity"
      v-model:level="reputationLevel"
      :game-text
      :material-data-map
      :name-text
      :bounty-offer="reputationBountyOffer"
      :function-text-ids="reputationFunctionTextIds"
      :offer-title="reputationOfferTitle"
      :progress="reputation"
      :reputation="reputationCity"
      @accept="acceptReputationOffer()"
      @close="closeScreen()"
    />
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
    <ShopScreen
      v-if="screenKind === ScreenKind.Shop && records.shopIdShopGoodMap"
      v-model:purchases="shopPurchases"
      :adventure-rank="rank"
      :game-text
      :get-world-now
      :goods="records.shopIdShopGoodMap.get(shopId) ?? []"
      :inventory
      :item-rooms
      :material-data-map
      :name-text
      :now="worldNow"
      :reputation-level="reputation.level"
      :shop-id
      :wallet
      @close="closeScreen()"
      @update:inventory="(nextInventory) => setInventory(nextInventory)"
      @update:wallet="(nextWallet) => setWallet(nextWallet)"
    />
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
    <StatueScreen
      v-if="screenKind === ScreenKind.Blessing"
      v-model:auto-recover="autoRecoverSetting"
      v-model:power="restorativePower"
      :game-text
      :get-level="getCharacterLevel"
      :get-max-health="getStatueMaxHealth"
      :get-name="getCharacterName"
      :get-now="getWorldNow"
      :now="worldNow"
      :party
      :statue-count="resonatedRegionIds.length"
      @close="closeScreen()"
      @worship="screenKind = ScreenKind.Worship"
    />
    <StatueWorshipScreen
      v-if="screenKind === ScreenKind.Worship && worshipRegionId"
      :game-text
      :get-item-name="getWorshipItemName"
      :levels="worshipLevels"
      :progress="getRegionProgress(worshipRegionId)"
      @blessing="screenKind = ScreenKind.Blessing"
      @claim="claimWorship()"
      @close="closeScreen()"
      @offer="offerWorship()"
    />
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
    <CookingScreen
      v-if="screenKind === ScreenKind.Cooking && cookingRecipe && records.cookingTalents"
      v-model:progress="cookingProgress"
      v-model:recipe="cookingRecipe"
      :avatar-id="activeCharacterId"
      :game-text
      :inventory
      :item-rooms
      :material-data-map
      :name-text
      :random="kitContext.random"
      :recipes="openCookingRecipes"
      :talent="records.cookingTalents[activeCharacterId]"
      @close="closeScreen()"
      @update:inventory="(nextInventory) => setInventory(nextInventory)"
    />
    <ProcessingScreen
      v-if="screenKind === ScreenKind.Processing && records.processingRecipes"
      v-model:jobs="processingJobs"
      :game-text
      :inventory
      :item-rooms
      :material-data-map
      :name-text
      :now="getWorldNow"
      :recipes="records.processingRecipes"
      @close="closeScreen()"
      @update:inventory="(nextInventory) => setInventory(nextInventory)"
    />
    <CraftingScreen
      v-if="screenKind === ScreenKind.Crafting && records.craftingRecipes && records.craftingStrongboxes"
      v-model:crafted-count-map="craftedCountMap"
      :adventure-rank="rank"
      :artifact-drop-tables="craftingArtifactDropTables"
      :crafters="crafting.crafters"
      :game-text
      :get-world-now
      :initial-crafter-id="crafting.crafterId"
      :inventory
      :item-rooms
      :material-data-map
      :name-text
      :now="worldNow"
      :progress="craftingProgress"
      :random="kitContext.random"
      :recipes="records.craftingRecipes"
      :reliquary-piece-entry-map
      :resin-param
      :strongboxes="records.craftingStrongboxes"
      :wallet
      :weapon-data-map="statTables.weaponDataMap"
      @achievement-events="(achievementEvents) => events.emit('achievementEvents', achievementEvents)"
      @close="closeScreen()"
      @update:inventory="(nextInventory) => setInventory(nextInventory)"
      @update:wallet="(nextWallet) => setWallet(nextWallet)"
    />
    <ForgeScreen
      v-if="
        screenKind === ScreenKind.Forge && records.forgeDailyPointCap && records.forgeRecipes && records.forgeTalents
      "
      v-model:amount="forgeAmount"
      v-model:progress="forgeProgress"
      v-model:recipe-id="forgeRecipeId"
      v-model:tab="forgeTab"
      :adventure-rank="rank"
      :daily-point-cap="records.forgeDailyPointCap"
      :definitions="forgeDefinitions"
      :forge-queue-player-levels="statTables.forgeQueuePlayerLevels"
      :forge-talents="records.forgeTalents"
      :game-text
      :inventory
      :is-in-realm="false"
      :item-rooms
      :material-data-map
      :names="nameText"
      :now="forgeNow"
      :party-character-ids="deployedCharacterIds"
      :resin-param
      :random="kitContext.random"
      :recipes="forgeRecipes"
      :wallet
      :weapons="forgeWeapons"
      @achievement-events="(achievementEvents) => events.emit('achievementEvents', achievementEvents)"
      @close="closeScreen()"
      @gain-adventure-exp="(amount) => gainWorldAdventureExp(amount)"
      @update:inventory="(nextInventory) => setInventory(nextInventory)"
      @update:wallet="(nextWallet) => setWallet(nextWallet)"
    />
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
