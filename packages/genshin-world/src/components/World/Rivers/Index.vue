<script setup lang="ts">
import type { SceneExport } from "#src/models/scene/SceneExport";
import type { RegionId } from "#src/models/shared/RegionId";
import type { LoadedRegion } from "#src/models/world/LoadedRegion";
import type { LightUniforms, SkyUniforms, WaterUniforms } from "genshin-engine";

import { useDrawnGeometries } from "#src/composables/useDrawnGeometries";
import { getOwnRegionData } from "#src/services/world/getOwnRegionData";
import { createRiverGeometry, createRiverMaterial } from "genshin-engine";
import { computed } from "vue";
import { SceneMesh, useSceneOwned } from "vue-threejs-headless";

interface Props {
  lightUniforms: LightUniforms;
  // The regions in reach, each with the rivers the game places in it
  regionDataMap: ReadonlyMap<RegionId, LoadedRegion>;
  // The game's own exports the world draws in place of ours, by component: a region whose export stands here draws its
  // Rivers itself, so its courses are left out
  sceneExportMap: ReadonlyMap<string, SceneExport>;
  skyUniforms: SkyUniforms;
  waterUniforms: WaterUniforms;
}

const { lightUniforms, regionDataMap, sceneExportMap, skyUniforms, waterUniforms } = defineProps<Props>();
const { own } = useSceneOwned();
const riverMaterial = own(createRiverMaterial(lightUniforms, skyUniforms, waterUniforms));
// Rebuilt as the regions in reach arrive or go, so the ribbons of a region that leaves are freed with it
const riverGeometries = computed(() =>
  getOwnRegionData(regionDataMap, sceneExportMap).flatMap(({ rivers }) =>
    rivers.map((course) => createRiverGeometry(course)),
  ),
);
useDrawnGeometries(riverGeometries);
</script>

<template>
  <SceneMesh v-for="geometry of riverGeometries" :key="geometry.uuid" :geometry :material="riverMaterial" />
</template>
