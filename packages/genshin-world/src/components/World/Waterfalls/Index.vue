<script setup lang="ts">
import type { SceneExport } from "#src/models/scene/SceneExport";
import type { LoadedRegion } from "#src/models/world/LoadedRegion";
import type { WaterUniforms } from "genshin-engine";

import { useOwnedResources } from "#src/composables/useOwnedResources";
import { getDrawnWaterfalls } from "#src/services/world/getDrawnWaterfalls";
import { getOwnRegionData } from "#src/services/world/getOwnRegionData";
import { createWaterfallGeometry, createWaterfallMaterial } from "genshin-engine";
import { computed, onUnmounted, watch } from "vue";

interface Props {
  // The regions in reach, each with the falls the game places in it
  regionDataMap: ReadonlyMap<string, LoadedRegion>;
  // The game's own exports the world draws in place of ours, by component: a region whose export stands here draws its
  // Falls itself, so its sheets are left out
  sceneExportMap: ReadonlyMap<string, SceneExport>;
  waterUniforms: WaterUniforms;
}

const { regionDataMap, sceneExportMap, waterUniforms } = defineProps<Props>();
const { own } = useOwnedResources();
const waterfallMaterial = own(createWaterfallMaterial(waterUniforms));
// Rebuilt as the regions in reach arrive or go, so the sheets of a region that leaves are freed with it
const waterfallGeometries = computed(() => {
  const regionWaterfalls = getOwnRegionData(regionDataMap, sceneExportMap).flatMap(({ waterfalls }) => waterfalls);
  const drawnWaterfalls = getDrawnWaterfalls(regionWaterfalls);
  return drawnWaterfalls.map((waterfall) => createWaterfallGeometry(waterfall));
});
// The sheets on screen, which teardown frees. Not the computed, which a region changed in the same flush leaves dirty
// Reading it would build sheets only to free them
let drawnWaterfallGeometries = waterfallGeometries.value;

watch(waterfallGeometries, (geometries, oldWaterfallGeometries) => {
  for (const geometry of oldWaterfallGeometries) geometry.dispose();
  drawnWaterfallGeometries = geometries;
});
onUnmounted(() => {
  for (const geometry of drawnWaterfallGeometries) geometry.dispose();
});
</script>

<template>
  <TresMesh v-for="geometry of waterfallGeometries" :key="geometry.uuid" :geometry :material="waterfallMaterial" />
</template>
