<script setup lang="ts">
import type { SceneExport } from "#src/models/scene/SceneExport";
import type { RegionId } from "#src/models/shared/RegionId";
import type { WindriseStatue } from "#src/models/windrise/WindriseStatue";
import type { WindriseSurfaces } from "#src/models/windrise/WindriseSurfaces";
import type { Landmark } from "#src/models/world/Landmark";
import type { LoadedRegion } from "#src/models/world/LoadedRegion";
import type { RegionPaletteMap } from "#src/models/world/RegionPaletteMap";
import type { RockLandmark } from "#src/models/world/RockLandmark";
import type { TreeGeometryCache } from "#src/models/world/TreeGeometryCache";
import type { TreeImpostor } from "#src/models/world/TreeImpostor";
import type { TreeSpecies } from "#src/models/world/TreeSpecies";
import type { LandmarkCollider, LightUniforms, WindUniforms } from "genshin-engine";
import type { BufferGeometry, DataTexture } from "three";

import WorldLandmarkBuildingScene from "#src/components/World/Landmark/Building/Index.vue";
import WorldLandmarkDomainEntranceScene from "#src/components/World/Landmark/DomainEntrance/Index.vue";
import WorldLandmarkOfferingScene from "#src/components/World/Landmark/Offering/Index.vue";
import WorldLandmarkPillarScene from "#src/components/World/Landmark/Pillar/Index.vue";
import WorldLandmarkRockScene from "#src/components/World/Landmark/Rock/Index.vue";
import WorldLandmarkStatueScene from "#src/components/World/Landmark/Statue/Index.vue";
import WorldLandmarkTreeScene from "#src/components/World/Landmark/Tree/Index.vue";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { LOAD_STEP_MEASURE_PREFIX } from "#src/services/loading/constants";
import {
  WAYPOINT_STAND_IN_COLOR,
  WAYPOINT_STAND_IN_HEIGHT,
  WAYPOINT_STAND_IN_WIDTH,
} from "#src/services/map/constants";
import { SCENE_FAMILY_KEY } from "#src/services/scene/constants";
import { OAK_BARK_PART, OAK_LEAF_PART } from "#src/services/windrise/constants";
import { getWindrisePartColor } from "#src/services/windrise/getWindrisePartColor";
import { getWindrisePartDetail } from "#src/services/windrise/getWindrisePartDetail";
import { getExportedLandmarkIds } from "#src/services/world/getExportedLandmarkIds";
import {
  createBoxesGeometry,
  createDitherFadeNode,
  createLeafMaterial,
  createObjectFadeNode,
  createToonMaterial,
} from "genshin-engine";
import { Group } from "three";
import { computed, onMounted, onUnmounted, watch } from "vue";
import { SceneGroup, useSceneGroup, useSceneOwned } from "vue-threejs-headless";

interface Props {
  // The world's ground at a point in its own coordinates, which each landmark stands on
  getGroundHeight: (x: number, z: number) => number;
  // The kinds a witness render draws in place of ours, which stay mounted, unseen
  hiddenKinds: LandmarkKind[];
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
  // The statue every Statue of The Seven is drawn as
  statue: WindriseStatue;
  // The families' surfaces, the oak's painting the trees and the statue's the statues
  surfaces: WindriseSurfaces;
  // The geometry each species is grown from, shared with the placed trees' impostor and disposed by its owner
  treeGeometryCache: TreeGeometryCache;
  windUniforms: WindUniforms;
}

const {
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
// Every landmark of every region in reach, built by its kind's kit, so a region's landmarks appear as its data
// Arrives and go when it is released
const regionLandmarks = computed(() => [...regionDataMap.values()].flatMap(({ landmarks }) => landmarks));
// A landmark is stood on the ground as it mounts, so the ground's height under it is part of its key: one whose ground
// Has moved since, as a region's laid ground arrives after its landmarks, is mounted again. A rock stands where its
// Record sets it, whatever the ground. A teleport waypoint and a domain entrance stand on the ground under their
// Arrival, which is where their pillar is placed
const getLandmarkKey = (landmark: Landmark): string => {
  if (landmark.kind === LandmarkKind.Rock) return landmark.id;
  const { x, z } =
    landmark.kind === LandmarkKind.TeleportWaypoint || landmark.kind === LandmarkKind.DomainEntrance
      ? landmark.arrival.position
      : landmark.position;
  return `${landmark.id}:${getGroundHeight(x, z)}`;
};
// Each landmark with the user data its group is given, made once per landmark rather than on every render of the list
const regionLandmarkEntries = computed(() =>
  regionLandmarks.value.map((landmark) => ({
    key: getLandmarkKey(landmark),
    landmark,
    userData: { [SCENE_FAMILY_KEY]: kindFamilyMap[landmark.kind] },
  })),
);
// The landmarks the exports draw in place of ours, read again as a region or a component's exports arrive or go
const exportedLandmarkIds = computed(() => getExportedLandmarkIds(regionLandmarks.value, sceneExportMap.values()));
// Each entry with whether its group is drawn: not while a witness render holds its kind, nor while an export draws it
const landmarkEntries = computed(() =>
  regionLandmarkEntries.value.map((entry) => ({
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
useSceneGroup(landmarksGroup);
const { own } = useSceneOwned();
// One material for each kind of landmark, made once and shared by every landmark of it, each mesh carrying what tells
// It from the rest: a building's or a statue's part its surface, a tree's mesh how far its impostor has faded in over
// It
const partMaterial = own(createToonMaterial({ isObjectSurface: true, lightUniforms, rampTexture }));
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

watch(regionLandmarkEntries, () => syncLandmarkColliders(), { flush: "post" });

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
    <WorldLandmarkStatueScene
      v-else-if="landmark.kind === LandmarkKind.StatueOfTheSeven"
      :get-ground-height
      :landmark
      :part-material
      :statue
      :surfaces
    />
    <WorldLandmarkBuildingScene
      v-else-if="landmark.kind === LandmarkKind.Building"
      :get-ground-height
      :landmark
      :part-material
      :region-palettes
    />
    <WorldLandmarkDomainEntranceScene
      v-else-if="landmark.kind === LandmarkKind.DomainEntrance"
      :get-ground-height
      :landmark
      :part-material
    />
    <WorldLandmarkPillarScene
      v-else-if="landmark.kind === LandmarkKind.TeleportWaypoint"
      :arrival="landmark.arrival"
      :color="WAYPOINT_STAND_IN_COLOR"
      :get-ground-height
      :height="WAYPOINT_STAND_IN_HEIGHT"
      :part-material
      :width="WAYPOINT_STAND_IN_WIDTH"
    />
    <WorldLandmarkOfferingScene
      v-else-if="landmark.kind === LandmarkKind.Offering"
      :get-ground-height
      :landmark
      :part-material
    />
    <WorldLandmarkRockScene
      v-else-if="landmark.kind === LandmarkKind.Rock"
      :geometry="getRockGeometry(landmark)"
      :landmark
      :part-material
    />
  </SceneGroup>
</template>
