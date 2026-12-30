<script setup lang="ts">
import type { SceneExport } from "#src/models/scene/SceneExport";
import type { RegionId } from "#src/models/shared/RegionId";
import type { LoadedRegion } from "#src/models/world/LoadedRegion";
import type { LightUniforms, SkyUniforms, WaterUniforms } from "genshin-engine";

import { useDrawnGeometries } from "#src/composables/useDrawnGeometries";
import { RIVER_STAND_IN_COURSE } from "#src/services/world/constants";
import { createStandInMesh } from "#src/services/world/createStandInMesh";
import { getOwnRegionData } from "#src/services/world/getOwnRegionData";
import { createRiverGeometry, createRiverMaterial } from "genshin-engine";
import { computed } from "vue";
import { SceneMesh, SceneObject, useSceneOwned } from "vue-threejs-headless";

interface Props {
  // Whether the world is shown. Until it is, a river of no size is drawn, whose drawing builds the program every river
  // Is drawn by, so the first region to arrive never waits on it
  isWorldReady: boolean;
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
const standInMesh = createStandInMesh(own(createRiverGeometry(RIVER_STAND_IN_COURSE)), riverMaterial);
// Rebuilt as the regions in reach arrive or go, so the ribbons of a region that leaves are freed with it
const riverGeometries = computed(() =>
  getOwnRegionData(regionDataMap, sceneExportMap).flatMap(({ rivers }) =>
    rivers.map((course) => createRiverGeometry(course)),
  ),
);
useDrawnGeometries(riverGeometries);
</script>

<template>
  <SceneObject :is-visible="!isWorldReady" :object="standInMesh" />
  <SceneMesh v-for="geometry of riverGeometries" :key="geometry.uuid" :geometry :material="riverMaterial" />
</template>
