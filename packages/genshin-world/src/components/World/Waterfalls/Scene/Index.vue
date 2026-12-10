<script setup lang="ts">
import type { SceneExport } from "#src/models/scene/SceneExport";
import type { LoadedRegion } from "#src/models/world/LoadedRegion";
import type { WaterUniforms } from "genshin-engine";

import { useDrawnGeometries } from "#src/composables/useDrawnGeometries";
import { getDrawnWaterfalls } from "#src/services/world/getDrawnWaterfalls";
import { getOwnRegionData } from "#src/services/world/getOwnRegionData";
import { createWaterfallGeometry, createWaterfallMaterial } from "genshin-engine";
import { Mesh } from "three";
import { computed } from "vue";
import { SceneObject, useSceneOwned } from "vue-threejs-headless";

interface Props {
  // The regions in reach, each with the falls the game places in it
  regionDataMap: ReadonlyMap<string, LoadedRegion>;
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
// One mesh a sheet, all of the one material, rebuilt with its geometry so a region that leaves takes its meshes too
const waterfallMeshes = computed(() =>
  waterfallGeometries.value.map((geometry) => new Mesh(geometry, waterfallMaterial)),
);
</script>

<template>
  <SceneObject v-for="mesh of waterfallMeshes" :key="mesh.uuid" :object="mesh" />
</template>
