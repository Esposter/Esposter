<script setup lang="ts">
import type { WorldLevelRow } from "#src/models/adventureRank/WorldLevelRow";
import type { TrounceBlossom } from "#src/models/bosses/TrounceBlossom";
import type { CharacterPackReader } from "#src/models/character/CharacterPackReader";
import type { ChestLockSource } from "#src/models/chest/ChestLockSource";
import type { DevRegistry } from "#src/models/dev/DevRegistry";
import type { Enemy } from "#src/models/enemy/Enemy";
import type { EnemyCamp } from "#src/models/enemy/EnemyCamp";
import type { EnemyDrops } from "#src/models/enemy/EnemyDrops";
import type { EnemyTables } from "#src/models/enemy/EnemyTables";
import type { ClearedCamp } from "#src/models/exploration/ClearedCamp";
import type { FishingPropPlace } from "#src/models/fishing/FishingPropPlace";
import type { FishingScene } from "#src/models/fishing/FishingScene";
import type { GatheringPlace } from "#src/models/gathering/GatheringPlace";
import type { Interactable } from "#src/models/interaction/Interactable";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitTaunt } from "#src/models/kit/KitTaunt";
import type { OculusPlace } from "#src/models/oculus/OculusPlace";
import type { Seelie } from "#src/models/puzzle/Seelie";
import type { RegionId } from "#src/models/shared/RegionId";
import type { ElementalSight } from "#src/models/sight/ElementalSight";
import type { MaterialSourcePlace } from "#src/models/wildlife/MaterialSourcePlace";
import type { Wildlife } from "#src/models/wildlife/Wildlife";
import type { WindriseData } from "#src/models/windrise/WindriseData";
import type { Catalogue } from "#src/models/world/Catalogue";
import type { MapPlace } from "#src/models/world/MapPlace";
import type { TerrainWorkerGround } from "#src/models/world/TerrainWorkerGround";
import type {
  GrassTrail,
  GroundPoint,
  LandmarkCollider,
  Locomotion,
  LocomotionPhase,
  QualityTier,
} from "genshin-engine";
import type { Object3D, Vector3 } from "three";

import CharacterModel from "#src/components/Character/Model/Index.vue";
import FishingProps from "#src/components/Fishing/Props/Index.vue";
import FishingSceneFish from "#src/components/Fishing/Scene/Fish/Index.vue";
import FishingSceneFloat from "#src/components/Fishing/Scene/Float/Index.vue";
import FishingSceneRod from "#src/components/Fishing/Scene/Rod/Index.vue";
import FishingSceneSplash from "#src/components/Fishing/Scene/Splash/Index.vue";
import QuestBeam from "#src/components/Quest/Beam/Index.vue";
import WorldCloudBanks from "#src/components/World/CloudBanks/Index.vue";
import WorldCritter from "#src/components/World/Critter/Index.vue";
import WorldEnemies from "#src/components/World/Enemies/Index.vue";
import WorldFrostbearingTree from "#src/components/World/FrostbearingTree/Index.vue";
import WorldGrass from "#src/components/World/Grass/Index.vue";
import WorldHalos from "#src/components/World/Halos/Index.vue";
import WorldInteractables from "#src/components/World/Interactables/Index.vue";
import WorldLandmarkModels from "#src/components/World/LandmarkModels/Index.vue";
import WorldLandmarks from "#src/components/World/Landmarks/Index.vue";
import WorldLofts from "#src/components/World/Lofts/Index.vue";
import WorldOriginGroup from "#src/components/World/OriginGroup/Index.vue";
import WorldPlants from "#src/components/World/Plants/Index.vue";
import WorldRivers from "#src/components/World/Rivers/Index.vue";
import WorldSightTrails from "#src/components/World/SightTrails/Index.vue";
import WorldTerrain from "#src/components/World/Terrain/Index.vue";
import WorldWater from "#src/components/World/Water/Index.vue";
import WorldWaterfalls from "#src/components/World/Waterfalls/Index.vue";
import WorldWeather from "#src/components/World/Weather/Index.vue";
import WorldWildlife from "#src/components/World/Wildlife/Index.vue";
import PlaceStandIns from "#src/components/World/Windrise/PlaceStandIns/Index.vue";
import { useLamps } from "#src/composables/useLamps";
import { useSceneExports } from "#src/composables/useSceneExports";
import { useAreaWeather } from "#src/composables/world/windrise/useAreaWeather";
import { useArrivalQueue } from "#src/composables/world/windrise/useArrivalQueue";
import { useCameraArea } from "#src/composables/world/windrise/useCameraArea";
import { useCharacterAvatar } from "#src/composables/world/windrise/useCharacterAvatar";
import { useFloatingOrigin } from "#src/composables/world/windrise/useFloatingOrigin";
import { usePostChain } from "#src/composables/world/windrise/usePostChain";
import { useRegionData } from "#src/composables/world/windrise/useRegionData";
import { useResidentSpots } from "#src/composables/world/windrise/useResidentSpots";
import { useSceneReady } from "#src/composables/world/windrise/useSceneReady";
import { useSheerColdGauge } from "#src/composables/world/windrise/useSheerColdGauge";
import { useSightTrailEnds } from "#src/composables/world/windrise/useSightTrailEnds";
import { useWindriseSky } from "#src/composables/world/windrise/useWindriseSky";
import { SnezhnayaPartFamily } from "#src/models/snezhnaya/SnezhnayaPartFamily";
import { WindrisePartFamily } from "#src/models/windrise/WindrisePartFamily";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { updateAvatarFaces } from "#src/services/character/avatar/updateAvatarFaces";
import { getCharacterPackReader } from "#src/services/character/getCharacterPackReader";
import {
  CLOUD_SHADOW_SEED,
  GRASS_CAPTURE_RESOLUTION,
  GRASS_CAPTURE_SIZE,
  TILE_SELECTION_CAPACITY,
} from "#src/services/constants";
import { getSightRadius } from "#src/services/elementalSight/getSightRadius";
import { createMondstadtWindUniforms } from "#src/services/mondstadt/createMondstadtWindUniforms";
import { findQuestTargetPosition } from "#src/services/quest/findQuestTargetPosition";
import { LEAF_SHADER, SCENE_FAMILY_KEY } from "#src/services/scene/constants";
import { SceneWitnessKey } from "#src/services/scene/SceneWitnessKey";
import {
  GRASS_BLADE_HEIGHT,
  GRASS_BLADE_WIDTH,
  MIDDLE_GRASS_RING,
  NEAR_GRASS_RING,
  RIM_STRENGTH,
  SHADOW_MAX_FAR,
  UNDERWATER_FOG_COLOR,
  UNDERWATER_FOG_DENSITY,
  WATER_CAUSTIC_STRENGTH,
  WATER_DEEP_COLOR,
  WATER_DEEP_DEPTH,
  WATER_FOAM_DEPTH,
  WATER_SHALLOW_COLOR,
  WINDRISE_RAMP_OPTIONS,
  WINDRISE_SCENE_EXPORT_COMPONENT,
} from "#src/services/windrise/constants";
import { createWindrisePavingGeometry } from "#src/services/windrise/createWindrisePavingGeometry";
import { createWindriseTerrainOptions } from "#src/services/windrise/createWindriseTerrainOptions";
import { LandmarkKindWindrisePartFamilyMap } from "#src/services/windrise/LandmarkKindWindrisePartFamilyMap";
import { createPartMaterials } from "#src/services/world/createPartMaterials";
import { createTreeGeometryCache } from "#src/services/world/createTreeGeometryCache";
import { createTreeSpeciesOptionsMap } from "#src/services/world/createTreeSpeciesOptionsMap";
import { WorldSceneExportFamilyMeshRegexMap } from "#src/services/world/WorldSceneExportFamilyMeshRegexMap";
import { watchImmediate } from "@vueuse/core";
import {
  createFogUniforms,
  createGradeLutTexture,
  createGroundCapture,
  createLeafMaterial,
  createLightUniforms,
  createPostUniforms,
  createRampTexture,
  createSightUniforms,
  createSkyUniforms,
  createSunLight,
  createTerrainSelection,
  createToonMaterial,
  createWaterUniforms,
  QualityTierSettingsMap,
} from "genshin-engine";
import { HemisphereLight, Mesh, Scene } from "three";
import {
  SceneGroup,
  SceneObject,
  SceneRoot,
  useSceneContext,
  useSceneDraw,
  useSceneFrame,
  useSceneOwned,
} from "vue-threejs-headless";

/* oxlint-disable-next-line no-restricted-imports -- exception: the parity page reaches a published scene's own parts
   with no prop for a host to see */
import { computed, inject, reactive, ref, shallowRef, watch } from "vue";

interface Props {
  // The character on the field, whose game model the host's exports draw in place of the pack's when it is the Traveler
  activeCharacterId: number;
  // The moments the defeated bosses fell, by their spawn keys, as the save holds them
  bossDefeatMap: ReadonlyMap<string, string>;
  // The spots of the bounties' targets standing in the world, which the sight leads a trail to while it is on
  bountyTrailEnds: GroundPoint[];
  // The regions and their areas, whose outlines bring a region's data within reach and set the weather the camera
  // Stands in
  catalogue: Catalogue;
  // What the character is drawn on, which the screen's controller moves in the world's own coordinates, so it is placed
  // Among everything in the world
  characterBody?: Object3D | undefined;
  // The readers of the published character packs by the character each is of.
  // The character on the field is drawn on the body from them.
  characterIdPackReaderMap: ReadonlyMap<number, CharacterPackReader>;
  // How the character on the field moves, by the capsule and speeds of its body type
  characterLocomotion?: Locomotion | undefined;
  createRegionRecordWorker: () => Worker;
  createTerrainWorker: () => Worker;
  // The development registry the look registers its variables with, given in development alone
  devRegistry?: DevRegistry | undefined;
  // The sight the screen turns on and off, which the world spreads its range by and lights its things under, none where
  // No screen holds one
  elementalSight?: ElementalSight | undefined;
  // The enemies in the world by their spawn key, which the enemies write as camps load and enemies die
  enemyMap: Map<string, Enemy>;
  // The moments the defeated enemies come back, by their spawn keys, for the camps with no boss among them
  enemyRespawnMap: ReadonlyMap<string, string>;
  // The game's enemy tables, which the camps spawn their enemies from
  enemyTables: EnemyTables;
  // The fishing-area props of each region, by its id, each drawn as a stand-in once its region is in reach
  fishingProps: Readonly<Partial<Record<RegionId, FishingPropPlace[]>>>;
  // The reel's pieces as the cast stands: the fish at the lure, the lure, and a strike's splash
  fishingScene: FishingScene;
  // The Frostbearing Trees the official map marks, each stood in at its place
  frostbearingTreePlaces: MapPlace[];
  // Where the hosted game data is read from, which each region's palettes are read from as it comes within reach
  gameDataBaseUrl: string;
  getAntiColdRatio: () => number;
  // The ground at a point as the world reads it now, a new function each time a height it gives may have changed, so
  // What is drawn once and held is written again on the change and not each frame
  getCurrentGroundHeight: (x: number, z: number) => number;
  // The world's ground at a point in its own coordinates, which everything placed in the world stands on
  getGroundHeight: (x: number, z: number) => number;
  // Where the maximum health of the character on the field is read, which the Sheer Cold gauge's damage is a share of
  getMaxHealth: () => number | undefined;
  // Where the locomotion phase of the character on the field is read, which the Sheer Cold gauge reads its swimming off
  getPhase: () => LocomotionPhase | undefined;
  // The water's level at a point in the world's own coordinates
  getWaterLevel: (x: number, z: number) => number;
  // The world's clock, which each defeat and each camp's load is read against
  getWorldNow: () => Temporal.Instant;
  // The bends the character leaves as it walks through the grass, which the grass parts round
  grassTrail: GrassTrail;
  // The game's minute of the day the clock is held at, in place of its running from the region's start
  heldMinutes?: number | undefined;
  // The drops and the residents in the world, each a row of the prompts and drawn as a stand-in
  interactables: Interactable[];
  // Whether a screen over the world holds its clock, as the game's menus pause its time
  isHeld: boolean;
  // Whether the world is paused under a cover, its canvas drawing only the frames it is asked for
  isPaused: boolean;
  // Whether the Time screen's weather control restores the Inazuma storms, which are lifted until it does
  isStormRestored: boolean;
  // The effects on the team, whose live taunts the enemies strike instead of the character within their aggro range
  kitEffectState: KitEffectState;
  // What the character's body and the camera collide with, which the landmarks are given to as they arrive
  landmarkCollider: LandmarkCollider;
  // The last teleport into each area, by the area's id and the one outside every area under the empty id, which holds a
  // Boss down until a teleport lands outside its area after its defeat
  lastTeleportAts: ReadonlyMap<string, Temporal.Instant>;
  // The material sources in the regions in reach that the character has not picked up, each a critter's stand-in
  // Unless its item is a chest
  materialSources: readonly MaterialSourcePlace[];
  // The mining outcrops standing now, each stood in as a rock at its place
  miningOutcropPlaces: GatheringPlace[];
  // The Oculi not yet found, each stood in at its place
  oculusPlaces: OculusPlace[];
  // The world coordinate the scene's origin stands on, which the screen's camera reads the ground through
  origin: Vector3;
  // The camps of the ley line outcrops whose fights run, which the world's enemies spawn whole as each fight starts
  outcropCamps: EnemyCamp[];
  qualityTier: QualityTier;
  // The targets the quests in progress name at their current steps, which the sight leads trails to while it is on
  questClueTargetIds: string[];
  // The navigated quest's objective, by the target its condition names, which a beam rises over, "" with none
  questTargetId: string;
  // Where the app serves each region's data, fetched by id as the camera comes within reach
  regionDataBaseUrl: string;
  // Where the host serves the developer's own exports of the game's scenes, drawn in place of our stand-ins of each
  // Family they hold, as only the development server does
  sceneExportBaseUrl: string;
  // The Seelies of Mondstadt, whose courts the sight leads a trail to while each rests
  seelies: Seelie[];
  // Each defeated boss's Trounce Blossom where it fell, which holds the boss until it is claimed or a teleport out of
  // Its area comes
  trounceBlossoms: ReadonlyMap<string, TrounceBlossom>;
  // The animals in the world, each stood at its place or fallen, which the session holds
  wildlifeList: Wildlife[];
  // Windrise's records: its ground, its surfaces, its oak, plants and paving, and its water
  windriseData: WindriseData;
  // The World Level the camps spawn at, from the player's Adventure EXP and quests
  worldLevel: number;
  // The game's world level table, which raises the camps' levels under a World Level
  worldLevelRows: readonly WorldLevelRow[];
}

const {
  activeCharacterId,
  bountyTrailEnds,
  catalogue,
  characterBody,
  characterIdPackReaderMap,
  characterLocomotion,
  createRegionRecordWorker,
  elementalSight,
  enemyMap,
  fishingProps,
  gameDataBaseUrl,
  getAntiColdRatio,
  getCurrentGroundHeight,
  getMaxHealth,
  getPhase,
  heldMinutes,
  isHeld,
  isPaused,
  isStormRestored,
  origin,
  qualityTier,
  questClueTargetIds,
  questTargetId,
  regionDataBaseUrl,
  sceneExportBaseUrl,
  seelies,
  windriseData,
} = defineProps<Props>();
const emit = defineEmits<{
  campLocks: [locks: ChestLockSource[]];
  charge: [];
  clearCamp: [camp: ClearedCamp];
  coldDamage: [damage: number];
  defeat: [enemy: Enemy, enemyDrops: EnemyDrops];
  enterCombat: [];
  leaveCombat: [];
  ready: [];
  respawn: [spawnKey: string];
  saveBossDefeat: [spawnKey: string, defeatedAt: string];
  saveRespawn: [spawnKey: string, respawnAt: string];
  sheerCold: [value: number];
  shieldBreak: [enemy: Enemy];
  strike: [enemy: Enemy, taunt: KitTaunt | undefined];
}>();
// The witness render's parts, drawn in place of ours of each family it names when the parity page provides them, beside
// Ours rather than in the floating origin's group, since the page's tools find the camera among their siblings and stay
// Within reach of the origin
const witness = inject(SceneWitnessKey, null);
const checkIsWitnessed = (family: SnezhnayaPartFamily | WindrisePartFamily): boolean =>
  witness?.families.value.includes(family) ?? false;
const hiddenLandmarkKinds = computed(() => [
  ...(checkIsWitnessed(WindrisePartFamily.Oak) ? [LandmarkKind.Tree] : []),
  ...(checkIsWitnessed(WindrisePartFamily.Statue) ? [LandmarkKind.StatueOfTheSeven] : []),
]);
// The canvas the scene is drawn on, which the pieces here attach to and draw through
const sceneContext = useSceneContext();
const { camera, scene } = sceneContext;
const { own } = useSceneOwned();
const rampTexture = own(createRampTexture(WINDRISE_RAMP_OPTIONS));
const lightUniforms = createLightUniforms();
// The one material for each light the parts a region places give off, its lofts and its landmarks' models alike
const partMaterials = createPartMaterials({ lightUniforms, rampTexture });
for (const partMaterial of Object.values(partMaterials)) own(partMaterial);
lightUniforms.rimStrength.value = RIM_STRENGTH;
const drawnCharacterAvatar = useCharacterAvatar(sceneExportBaseUrl, () => activeCharacterId, {
  lightUniforms,
  rampTexture,
});
// The avatar's model casts and takes the sun's shadow, as the world's character does
watchImmediate(
  () => drawnCharacterAvatar.value?.model,
  (model) => {
    if (!model) return;
    model.castShadow = true;
    model.receiveShadow = true;
  },
);
const { baseGrounds, groundLayers, oak, paving, plants, surfaces, water } = windriseData;
// The ground's quadtree, which the terrain streams and the grass reads, bounded by the heights Windrise's ground and
// Each region's ground laid over it stand between, and the records each terrain worker computes its tiles over
const terrainOptions = reactive(createWindriseTerrainOptions(baseGrounds, []));
const terrainWorkerGround: TerrainWorkerGround = { baseGrounds, groundLayers, surfaces, waterLevel: water.level };
// The trees the landmarks grow and the plants' impostor is baked from, each species' geometry built once for both
const treeSpeciesOptionsMap = createTreeSpeciesOptionsMap(oak);
const treeGeometryCache = own(createTreeGeometryCache(treeSpeciesOptionsMap));
// The paving stones round the statue, cut from the stone the statue is made of
const pavingGeometry = own(createWindrisePavingGeometry(paving));
const pavingMaterial = createToonMaterial({
  color: surfaces.Paving.color,
  detail: surfaces.Paving.detail,
  lightUniforms,
  rampTexture,
});
own(pavingMaterial);
const pavingMesh = new Mesh(pavingGeometry, pavingMaterial);
pavingMesh.castShadow = true;
pavingMesh.receiveShadow = true;
// The families the ground, paving, halos, lofts and grass groups mark themselves as, held once so each group is handed
// The same object
const groundUserData = { [SCENE_FAMILY_KEY]: WindrisePartFamily.Ground };
const pavingUserData = { [SCENE_FAMILY_KEY]: WindrisePartFamily.Paving };
const halosUserData = { [SCENE_FAMILY_KEY]: SnezhnayaPartFamily.Halos };
const loftsUserData = { [SCENE_FAMILY_KEY]: SnezhnayaPartFamily.Lofts };
const grassUserData = { [SCENE_FAMILY_KEY]: WindrisePartFamily.Grass };
// The two rings the grass is drawn in, held once so the grass is handed the same array each render
const grassRings = [NEAR_GRASS_RING, MIDDLE_GRASS_RING];
// The model's turn to face the camera's way, held once so the model is handed the same rotation each render
const characterModelRotation = [0, Math.PI, 0] as const;

const windUniforms = createMondstadtWindUniforms();
// The tier is read once: its cascades are built with the sun, and the scene is remounted to change it
const { cascadeCount, shadowMapSize } = QualityTierSettingsMap[qualityTier];
const sunLight = createSunLight({
  cascadeCount,
  cloudShadowSeed: CLOUD_SHADOW_SEED,
  maxFar: SHADOW_MAX_FAR,
  shadowMapSize,
});
const sun = own(sunLight.light);
own(sunLight.cascadedShadowNode);
own(sunLight.cloudShadowTexture);
// Shade is lit only by this, so the sky's colour above and the grass's below are the shade's colours
const hemisphere = own(new HemisphereLight());
const worldGroup = useFloatingOrigin(origin);
// Set once the world is ready, from which the regions in reach that the camera does not stand in are read
const isWorldReady = ref(false);
const { arrivalQueue, isArrivalSettled } = useArrivalQueue(isWorldReady);
// How many times the lofts, the landmarks and their models of arriving regions have been drawn, each an arrival whose
// Shadows are cast
const arrivalDrawCount = ref(0);
const {
  isRegionDataSettled,
  laidRegionMap,
  regionChestMap,
  regionDataMap,
  regionDataProgress,
  regionHaloGroupsMap,
  regionLampsMap,
  regionLoftsMap,
  regionMaterialSourceMap,
  regionOculusMap,
  regionPuzzlePlaceMap,
} = useRegionData(
  origin,
  regionDataBaseUrl,
  gameDataBaseUrl,
  catalogue,
  isWorldReady,
  arrivalQueue,
  createRegionRecordWorker,
);
// The game's own exports of Windrise and of each region in reach, where the host serves them, lit as our stand-ins are
// And drawn in their place: the leaf cards in the wind as our crowns are, and every other part in the toon material
const sceneExportMap = useSceneExports(
  sceneExportBaseUrl,
  () => [WINDRISE_SCENE_EXPORT_COMPONENT, ...regionDataMap.keys()],
  WorldSceneExportFamilyMeshRegexMap,
  ({ shader }) =>
    shader === LEAF_SHADER
      ? createLeafMaterial({ lightUniforms, rampTexture }, windUniforms)
      : createToonMaterial({ lightUniforms, rampTexture }),
);
// Whether ours of a family is drawn: not where a witness render draws the exports' in its place, nor where Windrise's
// Exports hold the family
const checkIsOwnFamilyDrawn = (family: WindrisePartFamily): boolean =>
  !checkIsWitnessed(family) && !sceneExportMap.get(WINDRISE_SCENE_EXPORT_COMPONENT)?.familyBoundsMap.has(family);
// The regions' grounds laid over Windrise's so far, which the terrain's workers raise every tile after by. The box the
// Terrain is bounded by widens to hold each one as it arrives
watch(laidRegionMap, (regionMap) =>
  Object.assign(terrainOptions, createWindriseTerrainOptions(baseGrounds, [...regionMap.values()])),
);
// The fishing-area props of the regions in reach, each region's drawn once its data is in reach, as its ground is laid
// Over the same reach
const loadedFishingProps = computed(() =>
  Array.from(regionDataMap.keys(), (region) => [region, fishingProps[region] ?? []] as const),
);
const fogUniforms = createFogUniforms();
const postUniforms = createPostUniforms();
// The sight's mask: the drops, the residents and the enemies, drawn in the colours the sight lights them, which the
// Post chain reads where its reach is. Its spread and strength are read off the screen's sight each frame, and none is
// Drawn while no screen gives one. Its stand-ins are placed in the world's own coordinates, so the scene is offset by
// The floating origin as the world's group is, and the reach's origin is read against the camera the same way
const sightScene = new Scene();
const sightUniforms = createSightUniforms();
useSceneFrame(() => {
  if (drawnCharacterAvatar.value) updateAvatarFaces(drawnCharacterAvatar.value, lightUniforms.sunDirection.value);
  sightScene.position.set(-origin.x, 0, -origin.z);
  if (!elementalSight) return;
  sightUniforms.origin.value.set(elementalSight.origin.x - origin.x, elementalSight.origin.z - origin.z);
  sightUniforms.radius.value = getSightRadius(elementalSight);
  sightUniforms.strength.value = elementalSight.isOn ? 1 : 0;
});
const waterUniforms = createWaterUniforms();
waterUniforms.causticStrength.value = WATER_CAUSTIC_STRENGTH;
waterUniforms.deepColor.value.set(WATER_DEEP_COLOR);
waterUniforms.deepDepth.value = WATER_DEEP_DEPTH;
waterUniforms.foamDepth.value = WATER_FOAM_DEPTH;
waterUniforms.level.value = water.level;
waterUniforms.shallowColor.value.set(WATER_SHALLOW_COLOR);
waterUniforms.underwaterFogColor.value.set(UNDERWATER_FOG_COLOR);
waterUniforms.underwaterFogDensity.value = UNDERWATER_FOG_DENSITY;
const skyUniforms = createSkyUniforms();
const cameraArea = useCameraArea(origin, catalogue);
const gradeLutTexture = own(createGradeLutTexture());
const { cloudBankCover, cloudCoverage, fogDensity, gameClock } = useWindriseSky({
  checkIsHeld: () => Boolean(isHeld) || heldMinutes !== undefined || (witness?.isClockHeld.value ?? false),
  enemyMap,
  fogUniforms,
  getArrivals: () => [isWorldReady.value, arrivalDrawCount.value, ...regionDataMap.keys(), ...sceneExportMap.keys()],
  getCharacterBody: () => characterBody,
  getCharacterLocomotion: () => characterLocomotion,
  getGradeLutMap: () =>
    cameraArea.regionId.value ? regionDataMap.get(cameraArea.regionId.value)?.gradeLutMap : undefined,
  getHeldMinutes: () => heldMinutes,
  getRegionId: () => cameraArea.regionId.value,
  getSubareaId: () => cameraArea.subareaId.value,
  gradeLutTexture,
  hemisphere,
  lightUniforms,
  origin,
  postUniforms,
  scene,
  skyUniforms,
  sunLight,
  windUniforms,
});
const lamps = computed(() => [...regionLampsMap.values()].flat());
useLamps({ arrivalQueue, gameClock, getLamps: () => lamps.value, lampUniforms: lightUniforms.lamps, origin });
// Where the residents stand at the clock's minute, which the quest's target and the world's prompts read
const { residentSpots } = useResidentSpots(regionDataMap, gameClock, origin, () => getCurrentGroundHeight);
const questTargetPosition = computed(() =>
  questTargetId ? findQuestTargetPosition(regionDataMap, residentSpots.value, questTargetId) : undefined,
);
// The ends the sight's trails lead to, which the world's trails are drawn to
const sightTrailEnds = useSightTrailEnds({
  getBountyTrailEnds: () => bountyTrailEnds,
  getQuestClueTargetIds: () => questClueTargetIds,
  getSeelies: () => seelies,
  regionDataMap,
});
// The characters whose model has failed to read, which the field draws from the Traveler's pack in their place
const unreadableCharacterIds = shallowRef<ReadonlySet<number>>(new Set());
// The reader of the pack that draws the character on the field: the Traveler's for a character the index lists no pack
// For or whose model has failed to read
const characterPackReader = computed(() =>
  getCharacterPackReader(characterIdPackReaderMap, activeCharacterId, unreadableCharacterIds.value),
);
// The tiles the terrain draws, which it writes each frame and what reads the ground compares against what it last read
const terrainDraws = createTerrainSelection(TILE_SELECTION_CAPACITY);
// How many tiles a ground arriving under them has built again in place, which the grass redraws its capture by
const terrainRebuildCount = ref(0);
// The ground under the camera from above, which the grass redraws as the camera moves and grows on, and the rain's
// Splashes stand on
const groundCapture = createGroundCapture(GRASS_CAPTURE_SIZE, GRASS_CAPTURE_RESOLUTION);
own(groundCapture.renderTarget);
own(groundCapture.material);
// The weather of the area the camera stands in, which Windrise's is clear in, as its reference screenshots are
const { areaChillLevel, areaWeather } = useAreaWeather(cameraArea, () => isStormRestored);
useSheerColdGauge({
  catalogue,
  getAntiColdRatio,
  getCharacterBody: () => characterBody,
  getMaxHealth,
  getPhase,
  getWeather: () => areaWeather.value,
  onColdDamage: (damage) => emit("coldDamage", damage),
  onSheerCold: (value) => emit("sheerCold", value),
});
const postPipeline = usePostChain(
  {
    fogUniforms,
    getQualityTier: () => qualityTier,
    gradeLutTexture,
    postUniforms,
    sightScene,
    sightUniforms,
    skyUniforms,
  },
  { camera: () => camera.value, draw: useSceneDraw, renderer: () => sceneContext.renderer, scene: () => scene },
);
// The terrain's ready event settles the ground, and the world is ready once the region the camera stands in has arrived
// Too
const settleTerrain = useSceneReady({
  advance: sceneContext.advance,
  checkIsPaused: () => isPaused,
  isRegionDataSettled,
  onReady: () => {
    isWorldReady.value = true;
    emit("ready");
  },
  postPipeline,
});
// The regions' data and grounds, and the spot each resident is shown at, which the world screen reads the residents
// And the world's ground from, and the clock the Time screen sets the hour of, and the weather the area shows, which a
// Developer's `state` reads. How much of the regions the camera stands in has arrived, and whether all that
// Arrived is built, are read by a jump's loading screen
defineExpose({
  areaWeather,
  gameClock,
  isArrivalSettled,
  laidRegionMap,
  regionChestMap,
  regionDataMap,
  regionDataProgress,
  regionMaterialSourceMap,
  regionOculusMap,
  regionPuzzlePlaceMap,
  residentSpots,
});
</script>

<template>
  <SceneObject :object="sun" />
  <SceneObject :object="sun.target" />
  <SceneObject :object="hemisphere" />
  <!-- The sky's own, which keep their distance from the eye, so outside the floating origin's group -->
  <WorldCloudBanks
    :cover="witness?.isAlone.value ? 0 : cloudBankCover"
    :is-world-ready
    :region-data-map
    :sky-uniforms
  />
  <SceneObject v-if="witness" :object="witness.parts" />
  <!-- Everything placed in the world is in this group, which the floating origin offsets -->
  <WorldOriginGroup :group="worldGroup">
    <SceneObject v-for="[component, { parts }] of sceneExportMap" :key="component" :object="parts" />
    <!-- Hidden rather than unmounted where the witness draws the ground, since the world is ready once its ground
      is -->
    <SceneGroup :is-visible="checkIsOwnFamilyDrawn(WindrisePartFamily.Ground)">
      <!-- Marked as the ground's family alone, so the grass, which a witness render never draws, is left out of
        ours -->
      <SceneGroup :user-data="groundUserData">
        <WorldTerrain
          :create-terrain-worker
          :dev-registry
          :draws="terrainDraws"
          :is-ground-settled="isRegionDataSettled"
          :light-uniforms
          :origin
          :ramp-texture
          :arrival-queue
          :laid-region-map
          :shadow-reach="SHADOW_MAX_FAR"
          :terrain-options
          :terrain-worker-ground
          :water-uniforms
          :wind-uniforms
          @ready="settleTerrain()"
          @rebuild="terrainRebuildCount++"
        />
      </SceneGroup>
      <WorldGrass
        :blade-height="GRASS_BLADE_HEIGHT"
        :blade-width="GRASS_BLADE_WIDTH"
        :ground-capture
        :grass-trail
        :light-uniforms
        :origin
        :quality-tier
        :ramp-texture
        :rings="grassRings"
        :terrain-draws
        :terrain-options
        :terrain-rebuild-count
        :water-uniforms
        :wind-uniforms
      />
    </SceneGroup>
    <!-- Marked as the paving family alone, so a witness render draws ours of the stones round the statue in place
      of the exports' -->
    <SceneGroup :is-visible="checkIsOwnFamilyDrawn(WindrisePartFamily.Paving)" :user-data="pavingUserData">
      <SceneObject :object="pavingMesh" />
    </SceneGroup>
    <!-- Ahead of the water, whose haze replaces the weather's under its surface -->
    <!-- Alone, the witness's exports are drawn with no haze and no clouds, so a pose is matched on their edges
      alone -->
    <WorldWeather
      :base-cloud-coverage="witness?.isAlone.value ? 0 : cloudCoverage"
      :base-fog-density="witness?.isAlone.value ? 0 : fogDensity"
      :chill-level="areaChillLevel"
      :fog-uniforms
      :get-ground-height
      :ground-capture
      :hemisphere
      :light-uniforms
      :origin
      :sky-uniforms
      :water-uniforms
      :weather="areaWeather"
      :wind-uniforms
    />
    <WorldWater
      :fog-uniforms
      :get-water-level
      :light-uniforms
      :origin
      :region-data-map
      :sea-level="water.level"
      :sky-uniforms
      :water-uniforms
    />
    <WorldWaterfalls :region-data-map :scene-export-map :water-uniforms />
    <WorldRivers :is-world-ready :light-uniforms :region-data-map :scene-export-map :sky-uniforms :water-uniforms />
    <WorldLandmarks
      :arrival-queue
      :get-ground-height="getCurrentGroundHeight"
      :hidden-kinds="hiddenLandmarkKinds"
      :is-world-ready
      :kind-family-map="LandmarkKindWindrisePartFamilyMap"
      :landmark-collider
      :light-uniforms
      :ramp-texture
      :region-data-map
      :scene-export-map
      :surfaces
      :tree-geometry-cache
      :wind-uniforms
      @draw="arrivalDrawCount++"
    />
    <WorldLandmarkModels
      :arrival-queue
      :get-ground-height="getCurrentGroundHeight"
      :hidden-kinds="hiddenLandmarkKinds"
      :kind-family-map="LandmarkKindWindrisePartFamilyMap"
      :landmark-collider
      :part-materials
      :region-data-map
      :scene-export-map
      @draw="arrivalDrawCount++"
    />
    <SceneGroup :is-visible="!checkIsWitnessed(SnezhnayaPartFamily.Lofts)" :user-data="loftsUserData">
      <WorldLofts
        :arrival-queue
        :is-world-ready
        :landmark-collider
        :part-materials
        :region-lofts-map
        :scene-export-map
        @draw="arrivalDrawCount++"
      />
    </SceneGroup>
    <SceneGroup :is-visible="!checkIsWitnessed(SnezhnayaPartFamily.Halos)" :user-data="halosUserData">
      <WorldHalos :fog-uniforms :is-world-ready :light-uniforms :region-halo-groups-map />
    </SceneGroup>
    <!-- The plants the game places round the oak, instanced once per prefab, drawn as the grass family alone where
      the witness does not -->
    <SceneGroup :is-visible="checkIsOwnFamilyDrawn(WindrisePartFamily.Grass)" :user-data="grassUserData">
      <WorldPlants
        :arrival-queue
        :get-ground-height="getCurrentGroundHeight"
        :light-uniforms
        :origin
        :plants
        :ramp-texture
        :surfaces
        :tree-geometry-cache
      />
    </SceneGroup>
    <!-- Enemies wander where the references show none, so a witness render, judged against them, draws none -->
    <WorldEnemies
      v-if="!witness"
      :kit-effect-state
      :enemy-map
      :enemy-respawn-map
      :boss-defeat-map
      :enemy-tables
      :get-ground-height="getCurrentGroundHeight"
      :get-world-now
      :is-held
      :is-paused
      :last-teleport-ats
      :trounce-blossoms
      :light-uniforms
      :outcrop-camps
      :ramp-texture
      :region-data-map
      :sight-scene
      :target="characterBody?.position"
      :world-level
      :world-level-rows
      @clear-camp="(camp) => emit('clearCamp', camp)"
      @camp-locks="(locks) => emit('campLocks', locks)"
      @defeat="(enemy, enemyDrops) => emit('defeat', enemy, enemyDrops)"
      @enter-combat="emit('enterCombat')"
      @leave-combat="emit('leaveCombat')"
      @respawn="(spawnKey) => emit('respawn', spawnKey)"
      @save-boss-defeat="(spawnKey, defeatedAt) => emit('saveBossDefeat', spawnKey, defeatedAt)"
      @save-respawn="(spawnKey, respawnAt) => emit('saveRespawn', spawnKey, respawnAt)"
      @shield-break="(enemy) => emit('shieldBreak', enemy)"
      @strike="(enemy, taunt) => emit('strike', enemy, taunt)"
    />
    <!-- The animals run from the character where the references show none, so a witness render draws none of them -->
    <WorldWildlife
      v-if="!witness"
      :get-ground-height="getCurrentGroundHeight"
      :is-held
      :light-uniforms
      :ramp-texture
      :target="characterBody?.position"
      :wildlife-list
      @charge="emit('charge')"
    />
    <!-- The critters stand at their material sources' points, which a witness render draws none of -->
    <WorldCritter
      v-if="!witness"
      :get-ground-height="getCurrentGroundHeight"
      :light-uniforms
      :material-sources
      :ramp-texture
    />
    <!-- The reel's pieces are drawn while a cast is out, which a witness render draws none of -->
    <FishingSceneFish
      v-if="!witness && fishingScene.fish"
      :fish="fishingScene.fish"
      :get-ground-height
      :light-uniforms
      :ramp-texture
    />
    <FishingSceneRod
      v-if="!witness && fishingScene.lure && characterBody"
      :get-ground-height
      :light-uniforms
      :lure="fishingScene.lure"
      :ramp-texture
      :target="characterBody.position"
    />
    <FishingSceneFloat
      v-if="!witness && fishingScene.lure"
      :get-ground-height
      :light-uniforms
      :lure="fishingScene.lure"
      :ramp-texture
    />
    <FishingSceneSplash
      v-if="!witness && fishingScene.lure && fishingScene.splash"
      :get-ground-height
      :light-uniforms
      :lure="fishingScene.lure"
      :splash="fishingScene.splash"
    />
    <!-- The Frostbearing Trees are stood in as well, which a witness render draws none of -->
    <WorldFrostbearingTree
      v-if="!witness"
      :get-ground-height="getCurrentGroundHeight"
      :light-uniforms
      :places="frostbearingTreePlaces"
      :ramp-texture
    />
    <!-- The fishing-area props are stood in as well, once per region in reach, which a witness render draws none of -->
    <template v-if="!witness">
      <FishingProps
        v-for="[region, places] of loadedFishingProps"
        :key="region"
        :light-uniforms
        :places
        :ramp-texture
      />
    </template>
    <PlaceStandIns
      v-if="!witness"
      :get-ground-height="getCurrentGroundHeight"
      :light-uniforms
      :mining-outcrop-places
      :oculus-places
      :ramp-texture
    />
    <!-- The drops and the residents in the world are stood in as well, which a witness render draws none of either -->
    <WorldInteractables
      v-if="!witness"
      :get-ground-height="getCurrentGroundHeight"
      :interactables
      :light-uniforms
      :ramp-texture
      :sight-scene
    />
    <QuestBeam v-if="questTargetPosition" :origin :position="questTargetPosition" />
    <!-- The sight's trails to the resting Seelies' courts and the bounties' targets, in the sight's scene only -->
    <WorldSightTrails
      :elemental-sight
      :ends="sightTrailEnds"
      :get-ground-height="getCurrentGroundHeight"
      :sight-scene
      :target="characterBody?.position"
    />
    <!-- The character on the field, on the controller's body -->
    <SceneObject v-if="characterBody" :object="characterBody" />
    <SceneRoot v-if="characterBody" :object="characterBody">
      <SceneObject
        v-if="drawnCharacterAvatar"
        :object="drawnCharacterAvatar.model"
        :rotation="characterModelRotation"
      />
      <CharacterModel
        v-else-if="characterPackReader"
        :key="characterPackReader.key"
        :character-id="characterPackReader.characterId"
        :character-pack-reader
        :light-uniforms
        :ramp-texture
        @error="(characterId) => (unreadableCharacterIds = new Set([...unreadableCharacterIds, characterId]))"
      />
    </SceneRoot>
  </WorldOriginGroup>
</template>
