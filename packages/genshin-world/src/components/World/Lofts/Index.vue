<script setup lang="ts">
import type { SceneExport } from "#src/models/scene/SceneExport";
import type { RegionId } from "#src/models/shared/RegionId";
import type { LoadedRegion } from "#src/models/world/LoadedRegion";
import type { PlacedLofts } from "#src/models/world/PlacedLofts";
import type { LandmarkCollider, LightUniforms, PlacedGeometry, PlacedMeshFiller } from "genshin-engine";
import type { BatchedMesh, DataTexture } from "three";
import type { ShallowReactive } from "vue";

import { LOFT_FILL_FRAME_MS } from "#src/services/constants";
import { LOAD_STEP_MEASURE_PREFIX } from "#src/services/loading/constants";
import { createPartMaterials } from "#src/services/world/createPartMaterials";
import { createPartMeshFillers } from "#src/services/world/createPartMeshFillers";
import { createPartStandInMeshes } from "#src/services/world/createPartStandInMeshes";
import { toPlacedGeometries } from "#src/services/world/toPlacedGeometries";
import { watchImmediate } from "@vueuse/core";
import { fillPlacedMesh } from "genshin-engine";
import { onUnmounted, shallowReactive, shallowRef } from "vue";
import { SceneObject, useSceneFrame, useSceneFrameDrawn, useSceneOwned } from "vue-threejs-headless";

interface Props {
  // Whether the world is shown. Until it is, a region's lofts are drawn whole at once, since nothing moves to be held
  // Up
  isWorldReady: boolean;
  // What the body and the camera collide with, given every loft of the regions in reach
  landmarkCollider: LandmarkCollider;
  lightUniforms: LightUniforms;
  rampTexture: DataTexture;
  // The regions in reach, each with the lofts of what the game places in it
  regionDataMap: ReadonlyMap<RegionId, LoadedRegion>;
  // The game's own exports the world draws in place of ours, by component: a region whose export stands here draws its
  // Parts itself, so ours are not drawn, and the body and the camera still collide with them
  sceneExportMap: ReadonlyMap<string, SceneExport>;
}

interface RegionLofts {
  // The meshes the scene draws, each added once it is whole
  drawnMeshes: ShallowReactive<BatchedMesh[]>;
  fillers: PlacedMeshFiller[];
  placedGeometries: PlacedGeometry[];
  regionId: RegionId;
}

const { isWorldReady, landmarkCollider, lightUniforms, rampTexture, regionDataMap } = defineProps<Props>();
const emit = defineEmits<{ draw: [] }>();
const { own } = useSceneOwned();
const loftMaterials = createPartMaterials({ lightUniforms, rampTexture });
for (const loftMaterial of Object.values(loftMaterials)) own(loftMaterial);
const standInMeshes = createPartStandInMeshes(loftMaterials);
for (const standInMesh of standInMeshes) own(standInMesh);
// The meshes still to be filled, each with the region it joins once it is
const openFillerRegionMap = new Map<PlacedMeshFiller, RegionLofts>();
let fillStart = 0;
const measureFill = () => {
  performance.measure(`${LOAD_STEP_MEASURE_PREFIX}lofts`, { start: fillStart });
};
// Each region's lofts, kept by what its worker handed over while it is in reach, so a region already in reach is not
// Built again as another arrives. A build is timed as the load step `lofts`, until every part of it is drawn
const placedRegionLoftsMap = new Map<readonly PlacedLofts[], RegionLofts>();
const getRegionLofts = (regionId: RegionId, placedLofts: readonly PlacedLofts[]): RegionLofts => {
  let regionLofts = placedRegionLoftsMap.get(placedLofts);
  if (!regionLofts) {
    if (openFillerRegionMap.size === 0) fillStart = performance.now();
    const placedGeometries = toPlacedGeometries(placedLofts);
    const fillers = createPartMeshFillers(placedGeometries, loftMaterials);
    regionLofts = {
      drawnMeshes: shallowReactive([]),
      fillers,
      placedGeometries: Object.values(placedGeometries).flat(),
      regionId,
    };
    for (const filler of fillers)
      if (isWorldReady) openFillerRegionMap.set(filler, regionLofts);
      else {
        fillPlacedMesh(filler);
        regionLofts.drawnMeshes.push(filler.mesh);
      }
    placedRegionLoftsMap.set(placedLofts, regionLofts);
    if (openFillerRegionMap.size === 0) measureFill();
  }
  return regionLofts;
};
// The meshes to be drawn for the first time, each unculled until that draw
const unsentMeshes = new Set<BatchedMesh>();
// The collider follows the regions in reach, and a region gone out of it frees what its lofts hold on the GPU
const syncRegionLofts = (drawnRegionLofts: readonly RegionLofts[]) => {
  landmarkCollider.syncPlacedGeometries(
    "lofts",
    drawnRegionLofts.flatMap(({ placedGeometries }) => placedGeometries),
  );
  for (const [placedLofts, regionLofts] of placedRegionLoftsMap)
    if (!drawnRegionLofts.includes(regionLofts)) {
      for (const filler of regionLofts.fillers) {
        openFillerRegionMap.delete(filler);
        unsentMeshes.delete(filler.mesh);
        filler.mesh.dispose();
      }
      placedRegionLoftsMap.delete(placedLofts);
    }
};
// The lofts are built in the watch, never in a computed, which only derives which regions in reach hold lofts
const regionLoftsList = shallowRef<RegionLofts[]>([]);
watchImmediate(
  () => [...regionDataMap].flatMap(([regionId, { lofts }]) => (lofts ? [{ lofts, regionId }] : [])),
  (loftsEntries) => {
    regionLoftsList.value = loftsEntries.map(({ lofts, regionId }) => getRegionLofts(regionId, lofts));
    syncRegionLofts(regionLoftsList.value);
  },
);
const setCulled = (mesh: BatchedMesh, isCulled: boolean) => {
  mesh.frustumCulled = isCulled;
  mesh.perObjectFrustumCulled = isCulled;
};
// A share of each frame fills the meshes of the parts that have arrived, one drawn a frame at most, since the GPU is
// Sent a mesh whole on the frame that first draws it. That frame draws all of it, in view or not, or every mesh behind
// The camera would be sent at once as it turned
useSceneFrame(() => {
  const [openFiller] = openFillerRegionMap;
  if (!openFiller) return;
  const [filler, { drawnMeshes }] = openFiller;
  if (fillPlacedMesh(filler, performance.now() + LOFT_FILL_FRAME_MS)) return;
  openFillerRegionMap.delete(filler);
  setCulled(filler.mesh, false);
  unsentMeshes.add(filler.mesh);
  drawnMeshes.push(filler.mesh);
  emit("draw");
  if (openFillerRegionMap.size === 0) measureFill();
});
// A mesh joins the scene as Vue mounts its piece, after the draw of the frame that filled it, so it is culled again
// Only once a frame has drawn with it in the scene
useSceneFrameDrawn(() => {
  for (const mesh of unsentMeshes)
    if (mesh.parent) {
      setCulled(mesh, true);
      unsentMeshes.delete(mesh);
    }
});
onUnmounted(() => {
  syncRegionLofts([]);
});
</script>

<template>
  <SceneObject v-for="mesh of standInMeshes" :key="mesh.uuid" :is-visible="!isWorldReady" :object="mesh" />
  <template v-for="{ drawnMeshes, regionId } of regionLoftsList" :key="regionId">
    <SceneObject
      v-for="mesh of drawnMeshes"
      :key="mesh.uuid"
      :is-visible="!sceneExportMap.has(regionId)"
      :object="mesh"
    />
  </template>
</template>
