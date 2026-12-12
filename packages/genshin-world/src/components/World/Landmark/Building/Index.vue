<script setup lang="ts">
import type { BuildingLandmark } from "#src/models/world/BuildingLandmark";
import type { RegionPaletteMap } from "#src/models/world/RegionPaletteMap";
import type { ToonNodeMaterial } from "genshin-engine";

import LandmarkPart from "#src/components/World/Landmark/Part/Index.vue";
import { createBuildingParts } from "#src/services/world/createBuildingParts";
import { SceneGroup, useSceneOwned } from "vue-threejs-headless";

interface Props {
  // The world's ground at a point in its own coordinates, which the building stands on
  getGroundHeight: (x: number, z: number) => number;
  landmark: BuildingLandmark;
  // The one material every landmark's part draws in, each in the surface its mesh carries
  partMaterial: ToonNodeMaterial;
  // The building colours the palette records of the regions in reach sample, which hold its own kit's, read with its
  // Region's data
  regionPalettes: Partial<RegionPaletteMap>;
}

const { getGroundHeight, landmark, regionPalettes } = defineProps<Props>();
const { building, heightOffset, position, rotation } = landmark;
const groundHeight = getGroundHeight(position.x, position.z);
// The building's region kit decides its parts, each drawn in its own colour, from its own kit's palette, which arrived
// With the building's region
const buildingParts = createBuildingParts(building, regionPalettes as RegionPaletteMap);
const { own } = useSceneOwned();
for (const { geometry } of buildingParts) own(geometry);
</script>

<template>
  <SceneGroup :position="[position.x, groundHeight + heightOffset, position.z]" :rotation="[0, rotation, 0]">
    <LandmarkPart
      v-for="({ color, geometry }, index) of buildingParts"
      :key="index"
      :color
      :geometry
      :material="partMaterial"
    />
  </SceneGroup>
</template>
