<script setup lang="ts">
import type { SceneExport } from "#src/models/scene/SceneExport";
import type { RegionId } from "#src/models/shared/RegionId";
import type { WindriseSurfaces } from "#src/models/windrise/WindriseSurfaces";
import type { ArrivalQueue } from "#src/models/world/ArrivalQueue";
import type { LoadedRegion } from "#src/models/world/LoadedRegion";
import type { RegionPaletteMap } from "#src/models/world/RegionPaletteMap";
import type { RockLandmark } from "#src/models/world/RockLandmark";
import type { TreeGeometryCache } from "#src/models/world/TreeGeometryCache";
import type { TreeImpostor } from "#src/models/world/TreeImpostor";
import type { TreeSpecies } from "#src/models/world/TreeSpecies";
import type { BuiltLandmark } from "#src/services/world/BuiltLandmark";
import type { LandmarkCollider, LightUniforms, WindUniforms } from "genshin-engine";
import type { BufferGeometry, DataTexture } from "three";

import WorldLandmarkBuildingScene from "#src/components/World/Landmark/Building/Index.vue";
import WorldLandmarkOfferingScene from "#src/components/World/Landmark/Offering/Index.vue";
import WorldLandmarkRockScene from "#src/components/World/Landmark/Rock/Index.vue";
import WorldLandmarkTreeScene from "#src/components/World/Landmark/Tree/Index.vue";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { LANDMARKS_PER_FRAME } from "#src/services/constants";
import { LOAD_STEP_MEASURE_PREFIX } from "#src/services/loading/constants";
import { SCENE_FAMILY_KEY } from "#src/services/scene/constants";
import { OAK_BARK_PART, OAK_LEAF_PART } from "#src/services/windrise/constants";
import { getWindrisePartColor } from "#src/services/windrise/getWindrisePartColor";
import { getWindrisePartDetail } from "#src/services/windrise/getWindrisePartDetail";
import { checkIsBuiltLandmark } from "#src/services/world/BuiltLandmark";
import { ROCK_STAND_IN_BOXES } from "#src/services/world/constants";
import { createStandInMesh } from "#src/services/world/createStandInMesh";
import { getExportedLandmarkIds } from "#src/services/world/getExportedLandmarkIds";
import { watchImmediate } from "@vueuse/core";
import {
  createBoxesGeometry,
  createDitherFadeNode,
  createLeafMaterial,
  createObjectFadeNode,
  createToonMaterial,
} from "genshin-engine";
import { Group } from "three";
import { computed, onMounted, onUnmounted, shallowRef, watch } from "vue";
import {
  SceneGroup,
  SceneObject,
  SceneRoot,
  useSceneContext,
  useSceneGroup,
  useSceneOwned,
} from "vue-threejs-headless";

interface LandmarkEntry {
  key: string;
  landmark: BuiltLandmark;
  userData: Record<string, unknown>;
}

interface Props {
  // The landmarks are stood through it, a few a frame, so an arriving region's hold no frame up
  arrivalQueue: ArrivalQueue;
  // The world's ground at a point in its own coordinates, which each landmark stands on
  getGroundHeight: (x: number, z: number) => number;
  // The kinds a witness render draws in place of ours, which stay mounted, unseen
  hiddenKinds: LandmarkKind[];
  // Whether the world is shown. Until it is, a rock of no size is drawn, whose drawing builds the program every rock is
  // Drawn by, so the first region to arrive never waits on it
  isWorldReady: boolean;
  // The witness family each kind's landmarks stand for, marked on their groups so a witness render draws ours of it
  kindFamilyMap?: Partial<Record<LandmarkKind, string>> | undefined;
  // What the body and the camera collide with, given each landmark as it arrives
  landmarkCollider: LandmarkCollider;
  lightUniforms: LightUniforms;
  rampTexture: DataTexture;
  // The regions in reach, each with the palettes its buildings are drawn in
  regionDataMap: ReadonlyMap<RegionId, LoadedRegion>;
  // The game's own exports the world draws, by component, in place of each landmark standing within a family of theirs
  // Its kind stands in for, which stays mounted, unseen, so the body and the camera still collide with ours
  sceneExportMap: ReadonlyMap<string, SceneExport>;
  // The families' surfaces, the oak's painting the trees
  surfaces: WindriseSurfaces;
  // The geometry each species is grown from, shared with the placed trees' impostor and disposed by its owner
  treeGeometryCache: TreeGeometryCache;
  windUniforms: WindUniforms;
}

const {
  arrivalQueue,
  getGroundHeight,
  hiddenKinds,
  kindFamilyMap = {},
  landmarkCollider,
  lightUniforms,
  rampTexture,
  regionDataMap,
  sceneExportMap,
  surfaces,
  windUniforms,
} = defineProps<Props>();
// Some of the landmarks as they are stood, an arrival whose shadows are cast
const emit = defineEmits<{ draw: [] }>();
// Every landmark of every region in reach built by a kit of its kind, so a region's landmarks appear as its data
// Arrives and go when it is released. A waypoint, a statue and a domain's door are drawn as models beside them, by
// `World/LandmarkModels`
const regionLandmarks = computed(() =>
  [...regionDataMap.values()].flatMap(({ landmarks }) =>
    landmarks.filter((landmark) => checkIsBuiltLandmark(landmark)),
  ),
);
// A landmark is stood on the ground as it mounts, so the ground's height under it is part of its key: one whose ground
// Has moved since, as a region's laid ground arrives after its landmarks, is mounted again. A rock stands where its
// Record sets it, whatever the ground
const getLandmarkKey = (landmark: BuiltLandmark): string => {
  if (landmark.kind === LandmarkKind.Rock) return landmark.id;
  return `${landmark.id}:${getGroundHeight(landmark.position.x, landmark.position.z)}`;
};
// Each landmark with the user data its group is given, made once per landmark rather than on every render of the list
const regionLandmarkEntries = computed(() =>
  regionLandmarks.value.map((landmark): LandmarkEntry => ({
    key: getLandmarkKey(landmark),
    landmark,
    userData: { [SCENE_FAMILY_KEY]: kindFamilyMap[landmark.kind] },
  })),
);
// The landmarks standing, by their ids. Those that arrive or whose ground has moved are stood a few a frame, one whose
// Ground has moved standing where it did until then, since each is built as it mounts
const standingEntryMap = shallowRef<ReadonlyMap<string, LandmarkEntry>>(new Map());
const standNextLandmarks = (): boolean => {
  const entryMap = new Map<string, LandmarkEntry>();
  let mountedCount = 0;
  for (const entry of regionLandmarkEntries.value) {
    const { id } = entry.landmark;
    const standingEntry = standingEntryMap.value.get(id);
    const isDue = standingEntry?.key !== entry.key;
    if (!isDue || mountedCount < LANDMARKS_PER_FRAME) entryMap.set(id, entry);
    else if (standingEntry) entryMap.set(id, standingEntry);
    if (isDue) mountedCount++;
  }
  standingEntryMap.value = entryMap;
  if (mountedCount > 0) emit("draw");
  return mountedCount > LANDMARKS_PER_FRAME;
};
watchImmediate(regionLandmarkEntries, () => {
  arrivalQueue.add(() => standNextLandmarks());
});
// The landmarks the exports draw in place of ours, read again as a region or a component's exports arrive or go
const exportedLandmarkIds = computed(() => getExportedLandmarkIds(regionLandmarks.value, sceneExportMap.values()));
// Each entry with whether its group is drawn: not while a witness render holds its kind, nor while an export draws it
const landmarkEntries = computed(() =>
  Array.from(standingEntryMap.value.values(), (entry) => ({
    ...entry,
    isVisible: !hiddenKinds.includes(entry.landmark.kind) && !exportedLandmarkIds.value.has(entry.landmark.id),
  })),
);
// The palettes every region in reach read with its data, which each of its buildings is drawn in
const regionPalettes = computed(() => {
  const mergedRegionPalettes: Partial<RegionPaletteMap> = {};
  for (const loadedRegion of regionDataMap.values()) Object.assign(mergedRegionPalettes, loadedRegion.regionPalettes);
  return mergedRegionPalettes;
});
// The landmarks are placed in this group in the world's own coordinates, and the collider is given each as it is built,
// Once the scene holds its meshes, and lets go of each as it goes. The collider reads the group's matrices, so it is
// Made here rather than reached through a template ref's readonly proxy
const landmarksGroup = new Group();
const { scene } = useSceneContext();
useSceneGroup(landmarksGroup);
const { own } = useSceneOwned();
// One material for each kind of landmark, made once and shared by every landmark of it, each mesh carrying what tells
// It from the rest: a building's part its surface, a tree's mesh how far its impostor has faded in over it
const partMaterial = own(createToonMaterial({ isObjectSurface: true, lightUniforms, rampTexture }));
const standInRockMesh = createStandInMesh(own(createBoxesGeometry(ROCK_STAND_IN_BOXES)), partMaterial);
standInRockMesh.castShadow = true;
standInRockMesh.receiveShadow = true;
const treeMeshMask = createDitherFadeNode(createObjectFadeNode()).not();
const barkMaterial = own(
  createToonMaterial({
    color: getWindrisePartColor(surfaces.Oak, OAK_BARK_PART),
    detail: getWindrisePartDetail(surfaces.Oak, OAK_BARK_PART),
    lightUniforms,
    rampTexture,
  }),
);
barkMaterial.maskNode = treeMeshMask;
const leafMaterial = own(
  createLeafMaterial(
    {
      color: getWindrisePartColor(surfaces.Oak, OAK_LEAF_PART),
      detail: getWindrisePartDetail(surfaces.Oak, OAK_LEAF_PART),
      lightUniforms,
      rampTexture,
    },
    windUniforms,
    treeMeshMask,
  ),
);
const treeSpeciesImpostorMap = new Map<TreeSpecies, TreeImpostor>();
// Each rock hull's geometry, built once from its boxes and shared by every place the hull stands in, in every load of
// Every region: it is found by the hull's name, since a region read again makes its boxes anew
const rockHullGeometryMap = new Map<string, BufferGeometry>();
const getRockGeometry = ({ boxes, hull }: RockLandmark): BufferGeometry => {
  let geometry = rockHullGeometryMap.get(hull);
  if (!geometry) {
    geometry = own(createBoxesGeometry(boxes));
    rockHullGeometryMap.set(hull, geometry);
  }
  return geometry;
};
// Gives the collider the landmarks that arrived since the last sync, whose colliders it builds on the main thread,
// Timed as the load step `landmark-colliders`. The build is synchronous, so the measure is written as it returns
const syncLandmarkColliders = (): void => {
  const start = performance.now();
  landmarkCollider.syncLandmarks(landmarksGroup);
  performance.measure(`${LOAD_STEP_MEASURE_PREFIX}landmark-colliders`, { start });
};

onMounted(() => {
  syncLandmarkColliders();
});

watch(standingEntryMap, () => syncLandmarkColliders(), { flush: "post" });

// The impostors are baked by the trees, which share them by species through this map, so the map frees them. They are
// Not owned by the tree that bakes one, since the other trees of its species keep drawing it
onUnmounted(() => {
  for (const { geometry, impostor, material } of treeSpeciesImpostorMap.values()) {
    geometry.dispose();
    material.dispose();
    impostor.albedoTarget.dispose();
    impostor.normalTarget.dispose();
  }
});
</script>

<template>
  <!-- Outside the landmarks' group, all of which the body collides with -->
  <SceneRoot :object="scene">
    <SceneObject :is-visible="!isWorldReady" :object="standInRockMesh" />
  </SceneRoot>
  <SceneGroup v-for="{ isVisible, key, landmark, userData } of landmarkEntries" :key :is-visible :user-data>
    <WorldLandmarkTreeScene
      v-if="landmark.kind === LandmarkKind.Tree"
      :bark-material
      :get-ground-height
      :landmark
      :leaf-material
      :light-uniforms
      :ramp-texture
      :surfaces
      :tree-geometry="treeGeometryCache.get(landmark.species)"
      :tree-species-impostor-map
    />
    <WorldLandmarkBuildingScene
      v-else-if="landmark.kind === LandmarkKind.Building"
      :get-ground-height
      :landmark
      :part-material
      :region-palettes
    />
    <WorldLandmarkOfferingScene
      v-else-if="landmark.kind === LandmarkKind.Offering"
      :get-ground-height
      :landmark
      :part-material
    />
    <WorldLandmarkRockScene v-else :geometry="getRockGeometry(landmark)" :landmark :part-material />
  </SceneGroup>
</template>
