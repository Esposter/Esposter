<script setup lang="ts">
import type { LoginCloudsData } from "#src/models/login/LoginCloudsData";
import type { LoginDoor } from "#src/models/login/LoginDoor";
import type { LoginGlide } from "#src/models/login/LoginGlide";
import type { LoginHulls } from "#src/models/login/LoginHulls";
import type { LoginPavingData } from "#src/models/login/LoginPavingData";
import type { LoginScroll } from "#src/models/login/LoginScroll";
import type { LoginSky } from "#src/models/login/LoginSky";
import type { LoginStone } from "#src/models/login/LoginStone";
import type { LoginStoneLight } from "#src/models/login/LoginStoneLight";
import type { LoginTimeOfDay } from "#src/models/login/LoginTimeOfDay";
import type { LoginTowers } from "#src/models/login/LoginTowers";
import type { LoginWalkway } from "#src/models/login/LoginWalkway";
import type { CloudLayerTextureProfiles, GameBloomStructure, QualityTier } from "genshin-engine";

import { usePostPipeline } from "#src/composables/usePostPipeline";
import { useSceneExports } from "#src/composables/useSceneExports";
import { LoginPartFamily } from "#src/models/login/LoginPartFamily";
import { LoginStage } from "#src/models/login/LoginStage";
import { createLoginClouds } from "#src/services/login/cloud/createLoginClouds";
import { LoginCloudCoverMap } from "#src/services/login/cloud/LoginCloudCoverMap";
import {
  LOGIN_BRIDGE_NORMAL_DETAIL_AMPLITUDE,
  LOGIN_BRIDGE_NORMAL_DETAIL_WAVELENGTH,
  LOGIN_BRIDGE_SURFACE_DETAIL,
  LOGIN_DOOR_LIGHT_MS,
  LOGIN_NO_EXPORTED_GROUPS,
  LOGIN_SCENE_EXPORT_COMPONENT,
} from "#src/services/login/constants";
import { applyLoginDoorLift } from "#src/services/login/door/applyLoginDoorLift";
import { computeLoginDoorLiftMs } from "#src/services/login/door/computeLoginDoorLiftMs";
import {
  LOGIN_DOOR_GLOW_COLOR,
  LOGIN_DOOR_NORMAL_DETAIL_AMPLITUDE,
  LOGIN_DOOR_NORMAL_DETAIL_WAVELENGTH,
  LOGIN_DOOR_PANEL_MATERIAL,
  LOGIN_DOOR_PANEL_STRENGTH,
  LOGIN_DOOR_SLIT_STRENGTH,
  LOGIN_DOOR_SLIT_WIDTH,
  LOGIN_DOOR_SURFACE_DETAIL,
  LOGIN_NO_LIFT,
} from "#src/services/login/door/constants";
import { createLoginDoorGeometry } from "#src/services/login/door/createLoginDoorGeometry";
import { createLoginDoorRelief } from "#src/services/login/door/createLoginDoorRelief";
import { followLoginWitnessDoor } from "#src/services/login/door/followLoginWitnessDoor";
import { getLoginDoorPosition } from "#src/services/login/door/getLoginDoorPosition";
import { rideLoginWitnessDoor } from "#src/services/login/door/rideLoginWitnessDoor";
import { createLoginHullsGeometry } from "#src/services/login/hull/createLoginHullsGeometry";
import { LoginPartFamilyMeshRegexMap } from "#src/services/login/LoginPartFamilyMeshRegexMap";
import { advanceLoginGlide } from "#src/services/login/scene/advanceLoginGlide";
import { computeLoginCameraHeight } from "#src/services/login/scene/computeLoginCameraHeight";
import { computeLoginCameraZ } from "#src/services/login/scene/computeLoginCameraZ";
import { computeLoginGlideTitleScrolled } from "#src/services/login/scene/computeLoginGlideTitleScrolled";
import {
  LOGIN_CAMERA_FAR,
  LOGIN_CAMERA_PITCH,
  LOGIN_CAMERA_YAW,
  LOGIN_CLOUD_COVERAGE,
  LOGIN_CLOUD_SEA_EDGE_END,
  LOGIN_CLOUD_SEA_EDGE_START,
  LOGIN_CLOUD_SEA_HEIGHT,
  LOGIN_CLOUD_SEA_OCTAVES,
  LOGIN_CLOUD_SEA_SCALE,
  LOGIN_CLOUD_SEA_SIZE,
  LOGIN_DOOR_RUSH_LIMIT,
  LOGIN_DOOR_RUSH_MS,
  LOGIN_DOOR_RUSH_SHARE,
  LOGIN_FOG_SCATTER_POWER,
  LOGIN_FOG_SCATTER_STRENGTH,
  LOGIN_FOG_START_DISTANCE,
  LOGIN_GLIDE_DOOR_SCROLLED,
  LOGIN_GLIDE_TITLE_SPEED,
  LOGIN_LIGHT_DISTANCE,
  LOGIN_RIM_STRENGTH,
  LOGIN_SCENE_READY_FRAME_COUNT,
  LOGIN_SHADOW_EXTENT,
  LOGIN_SHADOW_MAP_SIZE,
  LOGIN_SHADOW_NORMAL_BIAS,
  LOGIN_TOWERS_ROW_OFFSET,
} from "#src/services/login/scene/constants";
import { getLoginCameraFov } from "#src/services/login/scene/getLoginCameraFov";
import { getLoginDoorFormingLeftMs } from "#src/services/login/scene/getLoginDoorFormingLeftMs";
import { LoginOcclusionRadiusMap } from "#src/services/login/scene/LoginOcclusionRadiusMap";
import { LoginShadowBiasMap } from "#src/services/login/scene/LoginShadowBiasMap";
import { LoginShadowIntensityMap } from "#src/services/login/scene/LoginShadowIntensityMap";
import { LoginShadowRadiusMap } from "#src/services/login/scene/LoginShadowRadiusMap";
import { LoginSkyStateMap } from "#src/services/login/scene/LoginSkyStateMap";
import { loginStoneLight } from "#src/services/login/scene/loginStoneLight";
import { computeLoginTowerAtlas } from "#src/services/login/tower/computeLoginTowerAtlas";
import {
  LOGIN_TOWER_NORMAL_DETAIL_AMPLITUDE,
  LOGIN_TOWER_NORMAL_DETAIL_WAVELENGTH,
  LOGIN_TOWER_SURFACE_DETAIL,
} from "#src/services/login/tower/constants";
import { createLoginTowerFacade } from "#src/services/login/tower/createLoginTowerFacade";
import { createLoginTowersGeometry } from "#src/services/login/tower/createLoginTowersGeometry";
import { LOGIN_WALKWAY_SUNK_DISTANCE } from "#src/services/login/walkway/constants";
import { createLoginWalkway } from "#src/services/login/walkway/createLoginWalkway";
import { sinkLoginWitnessWalkway } from "#src/services/login/walkway/sinkLoginWitnessWalkway";
import { SCENE_FAMILY_KEY } from "#src/services/scene/constants";
import { createSceneSurfaceDetail } from "#src/services/scene/createSceneSurfaceDetail";
import { SceneWitnessKey } from "#src/services/scene/SceneWitnessKey";
import { getResultAsync } from "@esposter/shared";
import { watchImmediate } from "@vueuse/core";
import {
  applySkyState,
  applyStoneLight,
  createCloudLayerTextures,
  createCloudLayerUniforms,
  createFogUniforms,
  createLightUniforms,
  createNoiseNode,
  createNormalDetailNode,
  createPostUniforms,
  createSkyGradientTexture,
  createSkyNode,
  createSkyUniforms,
  createStoneMaterial,
  StoneNodeMaterial,
  synthesizeCloudLayerTextures,
} from "genshin-engine";
import { DirectionalLight, Euler, Group, HemisphereLight, Matrix4, Mesh, PlaneGeometry, Quaternion } from "three";
import {
  abs,
  color,
  exp,
  mix,
  modelWorldMatrix,
  positionLocal,
  positionWorld,
  smoothstep,
  uniform,
  vec2,
  vec3,
  vec4,
} from "three/tsl";
import { MeshBasicNodeMaterial } from "three/webgpu";
import {
  SceneObject,
  ScenePerspectiveCamera,
  useSceneContext,
  useSceneDraw,
  useSceneFrame,
  useSceneOwned,
} from "vue-threejs-headless";

/* oxlint-disable-next-line no-restricted-imports -- exception: the parity page reaches a published scene's own parts
   with no prop for a host to see */
import { computed, inject, onUnmounted } from "vue";

interface Props {
  // The shape of the bloom's chain, where a reference tests one of the game's other shapes, the game's own by default
  bloomStructure?: GameBloomStructure | undefined;
  // The statistics of the game's cloud layer textures, which our own are synthesized from
  cloudLayerTextures: CloudLayerTextureProfiles;
  // The sky's three cloud bands as their fit traced them
  clouds: LoginCloudsData;
  // The door's pieces and their lifts, where it stands and its relief
  door: LoginDoor;
  // The glide held still at this many metres scrolled, for a reference taken at one moment of the title's loop
  heldScrolled?: number | undefined;
  // The bridges' and the pillars' hulls, and where each stands
  hulls: LoginHulls;
  // Whether the scene draws the game's bloom, which a reference of the frame without it turns off to read the bloom by
  isBloomed?: false | undefined;
  isDoorLit: boolean;
  // The walkway's paving, carved and painted over its tops
  paving: LoginPavingData;
  qualityTier: QualityTier;
  // Where the host serves the developer's own exports of the game's scenes, the login's drawn in place of ours of each
  // Family they hold, as only the development server does
  sceneExportBaseUrl: string;
  // The rows the scene scrolls past the camera: the walkway's copies and the towers'
  scroll: LoginScroll;
  // The sky's gradient and its cloud layer
  sky: LoginSky;
  // The login screen's stage, which sets the glide's pace and, from the door's, brings it to rest at the door
  stage: LoginStage;
  // The stone each family of parts is carved from
  stone: LoginStone;
  // The stone's light at each hour
  stoneLight: LoginStoneLight;
  timeOfDay: LoginTimeOfDay;
  // The towers' facades, and where each stands
  towers: LoginTowers;
  // The walkway's pieces and the heights it spans
  walkway: LoginWalkway;
}

const {
  bloomStructure,
  cloudLayerTextures,
  clouds,
  door,
  heldScrolled,
  hulls,
  isBloomed = true,
  isDoorLit,
  paving,
  qualityTier,
  sceneExportBaseUrl,
  scroll,
  sky,
  stage,
  stone,
  stoneLight,
  timeOfDay,
  towers,
  walkway,
} = defineProps<Props>();
const emit = defineEmits<{ doorFormed: []; doorForming: [leftMs: number]; ready: [] }>();
// Where the door stands and how long it takes to rise, the camera's pose over the walkway and short of the door, and
// The walkway's and the towers' rows the glide wraps by, each read once from the records the scene is built from
const doorRestPosition = getLoginDoorPosition(door);
const doorLiftMs = computeLoginDoorLiftMs(door);
const cameraHeight = computeLoginCameraHeight(walkway);
const cameraRestZ = computeLoginCameraZ(door);
const walkwayRow = scroll.LoginScene_Bridge01_Vo;
const towersRow = scroll.LoginScene_Build_All;
// The door lights from a line down its middle outward, over the panel's own glow, as the game opens it: our panel and
// The exported one alike. The line is each piece's slit, read at the fragment's height and depth through the piece's
// Own transform, so a piece's rise carries its line with it
const doorGlow = uniform(0);
const doorSlitWorldX = modelWorldMatrix.mul(vec4(0, positionLocal.y, positionLocal.z, 1)).x;
const doorLightNode = color(LOGIN_DOOR_GLOW_COLOR).mul(
  doorGlow.mul(
    exp(abs(positionWorld.x.sub(doorSlitWorldX)).div(LOGIN_DOOR_SLIT_WIDTH).negate())
      .mul(LOGIN_DOOR_SLIT_STRENGTH)
      .add(LOGIN_DOOR_PANEL_STRENGTH),
  ),
);
// The witness render's parts, drawn in place of the fitted ones of each family it names when the parity page provides
// Them, alone when it asks
const witness = inject(SceneWitnessKey, null);
// The login's own exports where the host serves them, lit as our stone is, by the game's deferred pass from the scene's
// Stone light, and riding the glide as a witness render's parts do, which are drawn instead where the page provides
// Them
const sceneExportMap = useSceneExports(
  sceneExportBaseUrl,
  () => [LOGIN_SCENE_EXPORT_COMPONENT],
  { [LOGIN_SCENE_EXPORT_COMPONENT]: LoginPartFamilyMeshRegexMap },
  ({ name }) => {
    const material = new StoneNodeMaterial(loginStoneLight);
    if (name === LOGIN_DOOR_PANEL_MATERIAL) material.emissiveNode = doorLightNode;
    return material;
  },
);
const exportedParts = computed(() => witness?.parts ?? sceneExportMap.get(LOGIN_SCENE_EXPORT_COMPONENT)?.parts);
// Whether the exports draw a family in place of ours: the families a witness render names, else every family the
// Login's exports hold
const checkIsExported = (family: string): boolean =>
  witness
    ? witness.families.value.includes(family)
    : (sceneExportMap.get(LOGIN_SCENE_EXPORT_COMPONENT)?.familyBoundsMap.has(family) ?? false);
const checkIsOwnFamilyDrawn = (family: LoginPartFamily): boolean => !checkIsExported(family);
// The families the template draws ours of, each held as a computed so a row of copies does not ask again per render
const isWalkwayDrawn = computed(() => checkIsOwnFamilyDrawn(LoginPartFamily.Walkway));
const isTowersDrawn = computed(() => checkIsOwnFamilyDrawn(LoginPartFamily.Towers));
const isBridgesDrawn = computed(() => checkIsOwnFamilyDrawn(LoginPartFamily.Bridges));
const sceneContext = useSceneContext();
const { camera, scene } = sceneContext;
const { own } = useSceneOwned();
const lightUniforms = createLightUniforms();
lightUniforms.rimStrength.value = LOGIN_RIM_STRENGTH;
const light = own(new DirectionalLight());
// The light's shadow covers the walkway around the camera and follows it down the flight, as the moon's and the sun's
// Shadows of the towers fall across the walkway in the references
light.castShadow = true;
light.shadow.mapSize.setScalar(LOGIN_SHADOW_MAP_SIZE);
Object.assign(light.shadow.camera, {
  bottom: -LOGIN_SHADOW_EXTENT,
  far: LOGIN_LIGHT_DISTANCE * 2,
  left: -LOGIN_SHADOW_EXTENT,
  right: LOGIN_SHADOW_EXTENT,
  top: LOGIN_SHADOW_EXTENT,
});
light.shadow.normalBias = LOGIN_SHADOW_NORMAL_BIAS;
const hemisphere = own(new HemisphereLight());
const fogUniforms = createFogUniforms();
fogUniforms.baseHeight.value = LOGIN_CLOUD_SEA_HEIGHT;
fogUniforms.startDistance.value = LOGIN_FOG_START_DISTANCE;
fogUniforms.scatterPower.value = LOGIN_FOG_SCATTER_POWER;
fogUniforms.scatterStrength.value = LOGIN_FOG_SCATTER_STRENGTH;
const postUniforms = createPostUniforms();
const skyUniforms = createSkyUniforms();
skyUniforms.cloudCoverage.value = LOGIN_CLOUD_COVERAGE;
const skyTargets = {
  fogUniforms,
  hemisphere,
  light,
  lightDistance: LOGIN_LIGHT_DISTANCE,
  lightUniforms,
  postUniforms,
  skyUniforms,
};
// The sky's gradient, the game's own fitted, which its bottom colour and horizon halo ride up the sky
const skyGradient = own(createSkyGradientTexture(sky.gradient));
// The game's cloud layer over the sky, on its own fitted dome, its curl and its wisps' opacity its material's, over
// Textures of our own synthesized from the game's statistics into blank ones of their sizes an idle moment at a time
// Once the scene mounts; it draws nothing until an hour's settings are solved
const cloudLayerTextureMap = createCloudLayerTextures(cloudLayerTextures);
const cloudLayer = createCloudLayerUniforms(sky.cloudLayer, cloudLayerTextureMap);
for (const { value } of [cloudLayer.curl, cloudLayer.density, cloudLayer.normal, cloudLayer.profile, cloudLayer.wisps])
  own(value);
let isCloudLayerSynthesized = false;
// A failure is thrown on unhandled, where the browser logs it and the parity page, whose scene would otherwise never be
// Ready, fails with it
getResultAsync(() => synthesizeCloudLayerTextures(cloudLayerTextures, cloudLayerTextureMap)).match(
  () => {
    isCloudLayerSynthesized = true;
  },
  (error) => {
    throw error;
  },
);
cloudLayer.curlAmplitude.value = sky.cloudLayerMaterial.curlAmplitude;
cloudLayer.curlSpeed.value = sky.cloudLayerMaterial.curlSpeed;
cloudLayer.curlTiling.value = sky.cloudLayerMaterial.curlTiling;
cloudLayer.wispsOpacity.value = sky.cloudLayerMaterial.wispsOpacity;
scene.backgroundNode = createSkyNode(skyUniforms, skyGradient, cloudLayer);
const loginClouds = own(createLoginClouds(clouds, walkway, skyUniforms));
watchImmediate(
  () => timeOfDay,
  (newTimeOfDay) => {
    applySkyState(LoginSkyStateMap[newTimeOfDay], skyTargets);
    cloudLayer.lightDirection.value.copy(LoginSkyStateMap[newTimeOfDay].lightDirection);
    applyStoneLight(stoneLight[newTimeOfDay], loginStoneLight, light);
    light.shadow.bias = LoginShadowBiasMap[newTimeOfDay];
    light.shadow.intensity = LoginShadowIntensityMap[newTimeOfDay];
    light.shadow.radius = LoginShadowRadiusMap[newTimeOfDay];
    // Each hour's sky draws its own share of each band's clouds
    for (const [band, cover] of Object.entries(LoginCloudCoverMap[newTimeOfDay])) {
      const coverUniform = loginClouds.covers[band];
      if (coverUniform) coverUniform.value = cover;
    }
  },
);
// The stone each family of parts is carved from, as its game materials hold it, lit as the game's deferred pass lights
// It and drawn with no outline: the towers', the bridges', the walkway's, and the door's frame and its panel
const towersMaterial = own(createStoneMaterial(stone.towers, loginStoneLight));
// The towers' surfaces drawn over their lathes: each band's tone, its paint, its recesses and its gilding, and where a
// Tower stands open its colonnade lets the sky through
const towerAtlas = computeLoginTowerAtlas(towers);
const towerFacade = own(createLoginTowerFacade(towers, towerAtlas));
towersMaterial.colorNode = towerFacade.shade
  .mul(color(stone.towers.albedo))
  .mul(createSceneSurfaceDetail(towersMaterial, LoginPartFamily.Towers, LOGIN_TOWER_SURFACE_DETAIL));
towersMaterial.opacityNode = towerFacade.solid;
towersMaterial.alphaTest = 0.5;
// The towers' and bridges' procedural normal detail, at the wavelength their exports' surfaces read and the amplitude
// That brings their mean lean to the exports' bend (`LOGIN_TOWER_NORMAL_DETAIL_*`, `LOGIN_BRIDGE_NORMAL_DETAIL_*`)
towersMaterial.normalNode = createNormalDetailNode(
  LOGIN_TOWER_NORMAL_DETAIL_WAVELENGTH,
  LOGIN_TOWER_NORMAL_DETAIL_AMPLITUDE,
);
const bridgesMaterial = own(createStoneMaterial(stone.bridges, loginStoneLight));
// The bridges' grain over their flat colour, its octaves fitted to their exports' structure
// (`LOGIN_BRIDGE_SURFACE_DETAIL`)
bridgesMaterial.colorNode = color(stone.bridges.albedo).mul(
  createSceneSurfaceDetail(bridgesMaterial, LoginPartFamily.Bridges, LOGIN_BRIDGE_SURFACE_DETAIL),
);
bridgesMaterial.normalNode = createNormalDetailNode(
  LOGIN_BRIDGE_NORMAL_DETAIL_WAVELENGTH,
  LOGIN_BRIDGE_NORMAL_DETAIL_AMPLITUDE,
);
const doorFrameMaterial = own(createStoneMaterial(stone.door, loginStoneLight));
const doorMaterial = own(createStoneMaterial(stone.doorPanel, loginStoneLight, doorLightNode));
// The door's frame and panel lean their normals by the detail their exports' normal map gives them
// (`LOGIN_DOOR_NORMAL_DETAIL_*`)
const doorNormalNode = createNormalDetailNode(LOGIN_DOOR_NORMAL_DETAIL_WAVELENGTH, LOGIN_DOOR_NORMAL_DETAIL_AMPLITUDE);
doorFrameMaterial.normalNode = doorNormalNode;
doorMaterial.normalNode = doorNormalNode;
// The door's front painted with its panel's raised bands and its feet's gilding over its stone
const doorAlbedo = createLoginDoorRelief(door)
  .mul(color(stone.door.albedo))
  .mul(createSceneSurfaceDetail(doorFrameMaterial, LoginPartFamily.Door, LOGIN_DOOR_SURFACE_DETAIL));
doorFrameMaterial.colorNode = doorAlbedo;
doorMaterial.colorNode = doorAlbedo;
// Each family's tag, one object per family so every copy's mesh keeps the same prop identity across renders
const towersUserData = { [SCENE_FAMILY_KEY]: LoginPartFamily.Towers };
const bridgesUserData = { [SCENE_FAMILY_KEY]: LoginPartFamily.Bridges };
const towersGeometry = own(createLoginTowersGeometry(towers, towerAtlas));
const hullsGeometry = own(createLoginHullsGeometry(hulls));
// The walkway's row as one batch its facade places each frame, and the pieces its witness copies are sunk from
const walkwayFacade = own(createLoginWalkway(walkway, walkwayRow, paving, stone.walkway));
const { batch: walkwayBatch, pieces: walkwayPieces } = walkwayFacade;
// The door's pieces, each carried along its own lift as the door rises, off Vue's reactivity: a part a piece holds none
// Of is left out, and none is culled, as the door is not
const doorPieceGeometries = createLoginDoorGeometry(door);
for (const { frame, panel } of doorPieceGeometries) {
  own(frame);
  own(panel);
}
const doorPieces = doorPieceGeometries.map(({ frame, panel }) => {
  const piece = new Group();
  for (const [geometry, material] of [
    [frame, doorFrameMaterial],
    [panel, doorMaterial],
  ] as const) {
    if (geometry.getAttribute("position").count === 0) continue;
    const mesh = new Mesh(geometry, material);
    mesh.frustumCulled = false;
    mesh.receiveShadow = true;
    piece.add(mesh);
  }
  return piece;
});
const ownDoorMeshes = doorPieces.flatMap(({ children }) => [...children]);
const doorPieceGroup = new Group().add(...doorPieces);
doorPieceGroup.userData[SCENE_FAMILY_KEY] = LoginPartFamily.Door;
// Our door's turn, and where it stands so once it has risen, which the exported door's pieces are placed from
const doorRotation: [number, number, number] = [0, Math.PI, 0];
const doorRest = new Matrix4().makeRotationFromEuler(new Euler(...doorRotation)).setPosition(...doorRestPosition);
// The door's group, turned to face the camera and set where it stands; drawn at no size until it is due and has come
// Within the walkway's far end, when its rise scales it in
const doorGroup = new Group().add(doorPieceGroup);
doorGroup.rotation.set(...doorRotation);
doorGroup.position.set(...doorRestPosition);
doorGroup.scale.setScalar(0);
// The exported door rises in our door's place: its pieces ride ours, which are drawn only while it is not exported
watchImmediate(
  () => [exportedParts.value, checkIsExported(LoginPartFamily.Door)] as const,
  ([parts, isExported], _previous, onCleanup) => {
    for (const mesh of ownDoorMeshes) mesh.visible = !isExported;
    const family = parts?.children.find(({ name }) => name === LoginPartFamily.Door);
    if (!family) return;
    family.visible = false;
    if (!isExported) return;
    const copies = rideLoginWitnessDoor(family, doorPieces);
    onCleanup(() => {
      for (const copy of copies) copy.removeFromParent();
    });
  },
);
// The metres the cloud sea's billows have scrolled toward the camera
const cloudSeaScrolled = uniform(0);
// The cloud sea as billows of the clouds' own two colours, lit tops over shaded hollows, which the fog then pales
// Into the horizon as they recede
const cloudSeaMaterial = own(new MeshBasicNodeMaterial());
cloudSeaMaterial.colorNode = mix(
  skyUniforms.cloudShadeColor,
  skyUniforms.cloudLitColor,
  smoothstep(
    LOGIN_CLOUD_SEA_EDGE_START,
    LOGIN_CLOUD_SEA_EDGE_END,
    createNoiseNode(
      vec3(positionWorld.xz.add(vec2(0, cloudSeaScrolled)).mul(LOGIN_CLOUD_SEA_SCALE), 0),
      LOGIN_CLOUD_SEA_OCTAVES,
    ),
  ),
);
// The cloud sea's place, turn and plane size, each kept as one value so the template's props keep their identity
const cloudSeaPosition: [number, number, number] = [0, LOGIN_CLOUD_SEA_HEIGHT, 0];
const cloudSeaRotation: [number, number, number] = [-Math.PI / 2, 0, 0];
const cloudSeaGeometryArgs: [number, number] = [LOGIN_CLOUD_SEA_SIZE, LOGIN_CLOUD_SEA_SIZE];
const cloudSeaMesh = new Mesh(own(new PlaneGeometry(...cloudSeaGeometryArgs)), cloudSeaMaterial);
// No grade: every colour of the login is measured off its references through the tone mapping, the sky's, the haze's
// And the stone's light. The bloom is the game's own, lifting only what is past its threshold, and a reference that
// Reads it against its frame without it is opened with `isBloomed` off
usePostPipeline(
  { camera: () => camera.value, draw: useSceneDraw, renderer: () => sceneContext.renderer, scene: () => scene },
  () => qualityTier,
  { bloomStructure, fogUniforms, isBloomed, postUniforms, stoneLight: loginStoneLight },
  () => LoginOcclusionRadiusMap[timeOfDay],
  skyUniforms,
  cloudLayer,
);
let renderedFrameCount = 0;
let isReadyEmitted = false;
let isDoorForming = false;
let isDoorFormed = false;
// How long the door has been lit, which the rush toward it follows, and how long it has been rising into place
let rushMs = 0;
let riseMs = 0;
const checkIsDoorDue = (): boolean => stage === LoginStage.Door || stage === LoginStage.Entering;
// The door rises once it is due and has come within the walkway's far end, as its last blocks settle
let isDoorRising = false;
// The world glides toward the camera at the stage's pace and wraps each row by its length, the camera holding its one
// Pose, from the moment of the loop the title opens at; a scene mounted at the door starts at rest there. The glide,
// The door and the camera are placed in the render loop, off Vue's reactivity, so no template reads a value that moves.
// A held glide stands where it is held and never moves
const getStartGlide = (): LoginGlide => {
  if (heldScrolled !== undefined) return { scrolled: heldScrolled, speed: 0 };
  else if (checkIsDoorDue())
    return { scrolled: LOGIN_GLIDE_DOOR_SCROLLED, speed: 0, stopAt: LOGIN_GLIDE_DOOR_SCROLLED };
  else return { scrolled: computeLoginGlideTitleScrolled(walkwayRow), speed: LOGIN_GLIDE_TITLE_SPEED };
};
let glide = getStartGlide();
// The towers' row, scrolled with the glide each frame off Vue's reactivity, which would otherwise draw the
// Template anew
const towersGroup = new Group();
// Each copy's place along the towers' row, one array per copy that the towers and the bridges drawn at it both take, so
// Each mesh keeps its prop identity across renders
const towersCopyPositions: [number, number, number][] = Array.from({ length: towersRow.count }, (_value, index) => [
  0,
  0,
  index * towersRow.length,
]);
// Each copy's tower and its bridge, as meshes of the row's group in the order the copies stand. A family's copies
// Are shown while the family is drawn ours
const towerCopyMeshes: Mesh[] = [];
const bridgeCopyMeshes: Mesh[] = [];
const addCopyMesh = (
  copyPosition: [number, number, number],
  geometry: typeof towersGeometry,
  material: typeof towersMaterial,
  userData: Record<string, unknown>,
): Mesh => {
  const mesh = new Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData = userData;
  mesh.position.set(...copyPosition);
  towersGroup.add(mesh);
  return mesh;
};
for (const copyPosition of towersCopyPositions) {
  towerCopyMeshes.push(addCopyMesh(copyPosition, towersGeometry, towersMaterial, towersUserData));
  bridgeCopyMeshes.push(addCopyMesh(copyPosition, hullsGeometry, bridgesMaterial, bridgesUserData));
}
watchImmediate(isTowersDrawn, (isDrawn) => {
  for (const mesh of towerCopyMeshes) mesh.visible = isDrawn;
});
watchImmediate(isBridgesDrawn, (isDrawn) => {
  for (const mesh of bridgeCopyMeshes) mesh.visible = isDrawn;
});
// How far past its place of rest the door is, riding on the walkway's copy it comes to rest on
let doorAhead = 0;
// Where the camera stands along the walkway: it holds its pose, and on the click rushes on toward the door.
// A frame reads the camera's place the frame before wrote, as the frame's walkway and light reads always did
let cameraZ = cameraRestZ;
// The camera's place and turn at rest, kept as one value so the template's prop keeps its identity across renders
const cameraRestPosition: [number, number, number] = [0, cameraHeight, cameraRestZ];
// The camera's turn is the pose's YXZ rotation, which a piece's transform takes as XYZ, so it is converted
// Through a quaternion
const cameraTurn = new Euler().setFromQuaternion(
  new Quaternion().setFromEuler(new Euler(LOGIN_CAMERA_PITCH, LOGIN_CAMERA_YAW, 0, "YXZ")),
  "XYZ",
);
const cameraRotation: [number, number, number] = [cameraTurn.x, cameraTurn.y, cameraTurn.z];
useSceneFrame(({ camera: frameCamera, delta: frameDelta }) => {
  // The field of view follows the box's aspect, as the camera's own aspect does, but for a camera whose matrix a parity
  // Tool froze at a pose of its own (`setWitnessView`), which keeps the lens set with it
  if (frameCamera?.matrixAutoUpdate) {
    const fov = getLoginCameraFov(frameCamera.aspect);
    if (frameCamera.fov !== fov) {
      frameCamera.fov = fov;
      frameCamera.updateProjectionMatrix();
    }
  }
  // A tool holding the witness's clock holds the scene's time too, so one view draws one frame
  const delta = witness?.isClockHeld.value ? 0 : frameDelta;
  if (heldScrolled === undefined) glide = advanceLoginGlide(walkwayRow, glide, stage, delta);
  const { scrolled, stopAt = scrolled } = glide;
  // Read once a frame, where every walkway piece would otherwise ask again
  const isDoorDue = checkIsDoorDue();
  const walkwayScrolled = scrolled % walkwayRow.length;
  const [rowX, rowY, rowZ] = LOGIN_TOWERS_ROW_OFFSET;
  towersGroup.position.set(rowX, rowY, rowZ - (scrolled % towersRow.length));
  doorAhead = stopAt - scrolled;
  doorGroup.position.setZ(doorRestPosition[2] + doorAhead);
  // Once the door is due the walkway ends at it, and nothing past it is built
  const doorAheadOfCamera = doorRestPosition[2] + doorAhead - cameraZ;
  const dueDoorAheadOfCamera = isDoorDue ? doorAheadOfCamera : undefined;
  // The exported parts ride the glide with ours, off by whatever offset a witness tool sets them: their towers and
  // Bridges the row and their walkway the walkway's copies, assembling as ours does. Their door rides ours, its copies
  // At the offset too
  for (const group of exportedParts.value?.children ?? LOGIN_NO_EXPORTED_GROUPS) {
    const offset: [number, number, number] | undefined = group.userData.offset;
    const [x = 0, y = 0, z = 0] = offset ?? [];
    group.position.set(x, y, z);
    if (group.name === LoginPartFamily.Towers || group.name === LoginPartFamily.Bridges)
      group.position.add(towersGroup.position);
    else if (group.name === LoginPartFamily.Walkway) {
      group.position.z -= walkwayScrolled;
      sinkLoginWitnessWalkway(walkwayRow, group, walkwayPieces, cameraZ, dueDoorAheadOfCamera);
    } else if (group.name === LoginPartFamily.Door) followLoginWitnessDoor(group, doorPieces, doorRest);
  }
  walkwayFacade.update(walkwayScrolled, cameraZ, dueDoorAheadOfCamera);
  cloudSeaScrolled.value = scrolled;
  loginClouds.scroll(scrolled);
  light.target.position.set(0, 0, cameraZ + LOGIN_SHADOW_EXTENT / 2);
  light.position
    .copy(light.target.position)
    .addScaledVector(LoginSkyStateMap[timeOfDay].lightDirection, LOGIN_LIGHT_DISTANCE);
  fogUniforms.density.value = witness?.isAlone.value ? 0 : (LoginSkyStateMap[timeOfDay].fogDensity ?? 0);
  fogUniforms.heightFalloff.value = LoginSkyStateMap[timeOfDay].fogHeightFalloff ?? 0;
  fogUniforms.maxOpacity.value = LoginSkyStateMap[timeOfDay].fogMaxOpacity ?? 1;
  doorGlow.value = isDoorLit ? Math.min(doorGlow.value + (delta * 1000) / LOGIN_DOOR_LIGHT_MS, 1) : 0;
  rushMs = isDoorLit ? rushMs + delta * 1000 : 0;
  const share = Math.min(LOGIN_DOOR_RUSH_SHARE * (rushMs / LOGIN_DOOR_RUSH_MS) ** 2, LOGIN_DOOR_RUSH_LIMIT);
  cameraZ = cameraRestZ - share * (cameraRestZ - doorRestPosition[2]);
  camera.value?.position.setZ(cameraZ);
  isDoorRising = isDoorDue && (isDoorRising || doorAheadOfCamera <= LOGIN_WALKWAY_SUNK_DISTANCE);
  doorGroup.scale.setScalar(isDoorRising ? 1 : 0);
  riseMs = isDoorRising ? riseMs + delta * 1000 : 0;
  // The door begins to form a lead before it rises, once, with how much of that lead is left; the screen takes that as
  // The forming's start, and the login's music anchors the layer's envelope to the rise from it
  const formingLeftMs = isDoorDue ? getLoginDoorFormingLeftMs(doorAheadOfCamera, glide.speed) : undefined;
  if (!isDoorForming && formingLeftMs !== undefined) {
    isDoorForming = true;
    emit("doorForming", formingLeftMs);
  }
  if (!isDoorFormed)
    for (let pieceIndex = 0; pieceIndex < doorPieces.length; pieceIndex++) {
      const piece = doorPieces[pieceIndex];
      if (piece) applyLoginDoorLift(door, piece, door.pieces[pieceIndex]?.lift ?? LOGIN_NO_LIFT, riseMs);
    }
  // The door's own interface waits on the door, once its last piece has risen into place
  if (!isDoorFormed && isDoorRising && riseMs >= doorLiftMs) {
    isDoorFormed = true;
    emit("doorFormed");
  }
  renderedFrameCount++;
  if (
    isReadyEmitted ||
    renderedFrameCount < LOGIN_SCENE_READY_FRAME_COUNT ||
    (isDoorDue && riseMs < doorLiftMs) ||
    // The parity page's tools read the cloud layer over our own textures, so a scene they open waits on them
    (witness && !isCloudLayerSynthesized)
  )
    return;
  isReadyEmitted = true;
  emit("ready");
});

onUnmounted(() => {
  scene.backgroundNode = null;
});
</script>

<template>
  <ScenePerspectiveCamera :far="LOGIN_CAMERA_FAR" :position="cameraRestPosition" :rotation="cameraRotation" />
  <SceneObject :object="light" />
  <SceneObject :object="light.target" />
  <SceneObject :object="hemisphere" />
  <SceneObject v-if="!witness?.isAlone.value" :object="loginClouds.group" />
  <SceneObject v-if="exportedParts" :object="exportedParts" />
  <SceneObject v-if="isWalkwayDrawn" :object="walkwayBatch" />
  <!-- The towers' row, with their bridges and pillars, each copy its length ahead of the last -->
  <SceneObject :object="towersGroup" />
  <!-- The door turns to face the camera coming up the walkway from -z, and stands only once it is due and has come
    within the walkway's far end, on the copy the glide comes to rest on: the title's frames show no door at all. Until
    then it is drawn at no size and never culled, so its pipelines compile while the scene loads rather than stalling
    the frame it rises on -->
  <SceneObject :object="doorGroup" />
  <SceneObject
    v-if="!witness?.isAlone.value"
    :object="cloudSeaMesh"
    :position="cloudSeaPosition"
    :rotation="cloudSeaRotation"
  />
</template>
