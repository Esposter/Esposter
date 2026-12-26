<script setup lang="ts">
import type { SceneExport } from "#src/models/scene/SceneExport";
import type { RegionId } from "#src/models/shared/RegionId";
import type { LoadedRegion } from "#src/models/world/LoadedRegion";
import type { LoftsRecord } from "#src/models/world/LoftsRecord";
import type { Lamp, LandmarkCollider, LightUniforms, PlacedGeometry } from "genshin-engine";
import type { BatchedMesh, DataTexture } from "three";

import { LOAD_STEP_MEASURE_PREFIX } from "#src/services/loading/constants";
import { toLamps } from "#src/services/world/toLamps";
import { toPlacedLofts } from "#src/services/world/toPlacedLofts";
import { watchImmediate } from "@vueuse/core";
import {
  computeLampGrid,
  createLampGridTexture,
  createLampLightNode,
  createLampLightUniforms,
  createPlacedMesh,
  createToonMaterial,
} from "genshin-engine";
import { onUnmounted, shallowRef } from "vue";
import { SceneObject, useSceneOwned } from "vue-threejs-headless";

interface Props {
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
  lamps: Lamp[];
  meshes: BatchedMesh[];
  placedLofts: PlacedGeometry[];
  regionId: RegionId;
}

const { landmarkCollider, lightUniforms, rampTexture, regionDataMap } = defineProps<Props>();
const { own } = useSceneOwned();
// Each part is drawn in the colours its lofts carry. The game outlines its characters and not its buildings, and a city
// Seen from afar would be all outline
const lampLightUniforms = createLampLightUniforms();
const loftOptions = {
  isOutlined: false,
  isVertexColors: true,
  lampLightNode: createLampLightNode(lampLightUniforms),
  lightUniforms,
  rampTexture,
};
const loftMaterial = own(createToonMaterial(loftOptions));
// The windows and the lamps, which give off light of their own at night
const glowingLoftMaterial = own(createToonMaterial({ ...loftOptions, isGlowing: true }));
// Each region's lofts, kept by its record while it is in reach, so a region already in reach is not built again as
// Another arrives. A build is timed as the load step `lofts`
const recordRegionLoftsMap = new Map<LoftsRecord, RegionLofts>();
const getRegionLofts = (regionId: RegionId, record: LoftsRecord): RegionLofts => {
  let regionLofts = recordRegionLoftsMap.get(record);
  if (!regionLofts) {
    const start = performance.now();
    const { glowingLofts, placedLofts } = toPlacedLofts(record);
    const mesh = createPlacedMesh(placedLofts, loftMaterial);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const meshes = glowingLofts.length > 0 ? [mesh, createPlacedMesh(glowingLofts, glowingLoftMaterial)] : [mesh];
    regionLofts = { lamps: toLamps(glowingLofts), meshes, placedLofts: [...placedLofts, ...glowingLofts], regionId };
    recordRegionLoftsMap.set(record, regionLofts);
    performance.measure(`${LOAD_STEP_MEASURE_PREFIX}lofts`, { start });
  }
  return regionLofts;
};
// The light the regions' lamps throw on the city round them, held anew only as a region comes in reach or leaves it
const syncLampLight = (lamps: readonly Lamp[]) => {
  const lampGrid = computeLampGrid(lamps);
  lampLightUniforms.light.value.dispose();
  lampLightUniforms.light.value = createLampGridTexture(lampGrid);
  lampLightUniforms.origin.value.fromArray(lampGrid.origin);
  lampLightUniforms.size.value.fromArray(lampGrid.size);
};
// The collider follows the regions in reach, and a region gone out of it frees what its lofts hold on the GPU
const syncRegionLofts = (drawnRegionLofts: readonly RegionLofts[]) => {
  landmarkCollider.syncPlacedGeometries(
    "lofts",
    drawnRegionLofts.flatMap(({ placedLofts }) => placedLofts),
  );
  for (const [record, regionLofts] of recordRegionLoftsMap)
    if (!drawnRegionLofts.includes(regionLofts)) {
      for (const mesh of regionLofts.meshes) mesh.dispose();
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
    syncLampLight(regionLoftsList.value.flatMap(({ lamps }) => lamps));
  },
);
onUnmounted(() => {
  syncRegionLofts([]);
  lampLightUniforms.light.value.dispose();
});
</script>

<template>
  <template v-for="{ meshes, regionId } of regionLoftsList" :key="regionId">
    <SceneObject v-for="mesh of meshes" :key="mesh.uuid" :is-visible="!sceneExportMap.has(regionId)" :object="mesh" />
  </template>
</template>
