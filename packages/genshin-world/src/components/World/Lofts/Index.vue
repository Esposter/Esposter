<script setup lang="ts">
import type { SceneExport } from "#src/models/scene/SceneExport";
import type { LoadedRegion } from "#src/models/world/LoadedRegion";
import type { LoftsRecord } from "#src/models/world/LoftsRecord";
import type { LandmarkCollider, LightUniforms, PlacedGeometry } from "genshin-engine";
import type { BatchedMesh, DataTexture } from "three";

import { LOAD_STEP_MEASURE_PREFIX } from "#src/services/loading/constants";
import { toPlacedLofts } from "#src/services/world/toPlacedLofts";
import { watchImmediate } from "@vueuse/core";
import { createPlacedMesh, createToonMaterial } from "genshin-engine";
import { onUnmounted, shallowRef } from "vue";
import { SceneObject, useSceneOwned } from "vue-threejs-headless";

interface Props {
  // What the body and the camera collide with, given every loft of the regions in reach
  landmarkCollider: LandmarkCollider;
  lightUniforms: LightUniforms;
  rampTexture: DataTexture;
  // The regions in reach, each with the lofts of what the game places in it
  regionDataMap: ReadonlyMap<string, LoadedRegion>;
  // The game's own exports the world draws in place of ours, by component: a region whose export stands here draws its
  // Parts itself, so ours are not drawn, and the body and the camera still collide with them
  sceneExportMap: ReadonlyMap<string, SceneExport>;
}

interface RegionLofts {
  mesh: BatchedMesh;
  placedLofts: PlacedGeometry[];
  regionId: string;
}

const { landmarkCollider, lightUniforms, rampTexture, regionDataMap } = defineProps<Props>();
const { own } = useSceneOwned();
// Each part is drawn in the colours its lofts carry. The game outlines its characters and not its buildings, and a city
// Seen from afar would be all outline
const loftMaterial = own(createToonMaterial({ isOutlined: false, isVertexColors: true, lightUniforms, rampTexture }));
// Each region's lofts, kept by its record while it is in reach, so a region already in reach is not built again as
// Another arrives. A build is timed as the load step `lofts`
const recordRegionLoftsMap = new Map<LoftsRecord, RegionLofts>();
const getRegionLofts = (regionId: string, record: LoftsRecord): RegionLofts => {
  let regionLofts = recordRegionLoftsMap.get(record);
  if (!regionLofts) {
    const start = performance.now();
    const placedLofts = toPlacedLofts(record);
    const mesh = createPlacedMesh(placedLofts, loftMaterial);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    regionLofts = { mesh, placedLofts, regionId };
    recordRegionLoftsMap.set(record, regionLofts);
    performance.measure(`${LOAD_STEP_MEASURE_PREFIX}lofts`, { start });
  }
  return regionLofts;
};
// The collider follows the regions in reach, and a region gone out of it frees what its lofts hold on the GPU
const syncRegionLofts = (drawnRegionLofts: readonly RegionLofts[]) => {
  landmarkCollider.syncPlacedGeometries(drawnRegionLofts.flatMap(({ placedLofts }) => placedLofts));
  for (const [record, regionLofts] of recordRegionLoftsMap)
    if (!drawnRegionLofts.includes(regionLofts)) {
      regionLofts.mesh.dispose();
      recordRegionLoftsMap.delete(record);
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
onUnmounted(() => {
  syncRegionLofts([]);
});
</script>

<template>
  <SceneObject
    v-for="{ mesh, regionId } of regionLoftsList"
    :key="regionId"
    :is-visible="!sceneExportMap.has(regionId)"
    :object="mesh"
  />
</template>
