<script setup lang="ts">
import type { SceneExport } from "#src/models/scene/SceneExport";
import type { RegionId } from "#src/models/shared/RegionId";
import type { LoadedRegion } from "#src/models/world/LoadedRegion";
import type { WaterUniforms } from "genshin-engine";

import { useDrawnGeometries } from "#src/composables/useDrawnGeometries";
import { getDrawnWaterfalls } from "#src/services/world/getDrawnWaterfalls";
import { getOwnRegionData } from "#src/services/world/getOwnRegionData";
import { createWaterfallGeometry, createWaterfallMaterial } from "genshin-engine";
import { computed } from "vue";
import { SceneMesh, useSceneOwned } from "vue-threejs-headless";

interface Props {
  // The regions in reach, each with the falls the game places in it
  regionDataMap: ReadonlyMap<RegionId, LoadedRegion>;
  // The game's own exports the world draws in place of ours, by component: a region whose export stands here draws its
  // Falls itself, so its sheets are left out
  sceneExportMap: ReadonlyMap<string, SceneExport>;
  waterUniforms: WaterUniforms;
}

const { regionDataMap, sceneExportMap, waterUniforms } = defineProps<Props>();
const { own } = useSceneOwned();
const waterfallMaterial = own(createWaterfallMaterial(waterUniforms));
// Rebuilt as the regions in reach arrive or go, so the sheets of a region that leaves are freed with it
const waterfallGeometries = computed(() => {
  const regionWaterfalls = getOwnRegionData(regionDataMap, sceneExportMap).flatMap(({ waterfalls }) => waterfalls);
  const drawnWaterfalls = getDrawnWaterfalls(regionWaterfalls);
  return drawnWaterfalls.map((waterfall) => createWaterfallGeometry(waterfall));
});
useDrawnGeometries(waterfallGeometries);
</script>

<template>
  <SceneMesh v-for="geometry of waterfallGeometries" :key="geometry.uuid" :geometry :material="waterfallMaterial" />
</template>
