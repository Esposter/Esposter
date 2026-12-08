<script setup lang="ts">
import type { SceneExport } from "#src/models/scene/SceneExport";
import type { LoadedRegion } from "#src/models/world/LoadedRegion";
import type { LightUniforms, SkyUniforms, WaterUniforms } from "genshin-engine";

import { useOwnedResources } from "#src/composables/useOwnedResources";
import { getOwnRegionData } from "#src/services/world/getOwnRegionData";
import { createRiverGeometry, createRiverMaterial } from "genshin-engine";
import { computed, onUnmounted, watch } from "vue";

interface Props {
  lightUniforms: LightUniforms;
  // The regions in reach, each with the rivers the game places in it
  regionDataMap: ReadonlyMap<string, LoadedRegion>;
  // The game's own exports the world draws in place of ours, by component: a region whose export stands here draws its
  // Rivers itself, so its courses are left out
  sceneExportMap: ReadonlyMap<string, SceneExport>;
  skyUniforms: SkyUniforms;
  waterUniforms: WaterUniforms;
}

const { lightUniforms, regionDataMap, sceneExportMap, skyUniforms, waterUniforms } = defineProps<Props>();
const { own } = useOwnedResources();
const riverMaterial = own(createRiverMaterial(lightUniforms, skyUniforms, waterUniforms));
// Rebuilt as the regions in reach arrive or go, so the ribbons of a region that leaves are freed with it
const riverGeometries = computed(() =>
  getOwnRegionData(regionDataMap, sceneExportMap).flatMap(({ rivers }) =>
    rivers.map((course) => createRiverGeometry(course)),
  ),
);
// The ribbons on screen, which teardown frees. Not the computed, which a region changed in the same flush leaves dirty
// Reading it would build ribbons only to free them
let drawnRiverGeometries = riverGeometries.value;

watch(riverGeometries, (geometries, oldRiverGeometries) => {
  for (const geometry of oldRiverGeometries) geometry.dispose();
  drawnRiverGeometries = geometries;
});
onUnmounted(() => {
  for (const geometry of drawnRiverGeometries) geometry.dispose();
});
</script>

<template>
  <TresMesh v-for="geometry of riverGeometries" :key="geometry.uuid" :geometry :material="riverMaterial" />
</template>
