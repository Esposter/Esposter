<script setup lang="ts">
import type { BuildingLandmark } from "#src/models/world/BuildingLandmark";
import type { RegionPaletteMap } from "#src/models/world/RegionPaletteMap";
import type { ToonNodeMaterial } from "genshin-engine";

import { createBuildingParts } from "#src/services/world/createBuildingParts";
import { createObjectSurfaceUserData } from "genshin-engine";
import { SceneGroup, SceneMesh, useSceneOwned } from "vue-threejs-headless";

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
const { own } = useSceneOwned();
// The building's region kit decides its parts, each drawn in its own colour, from its own kit's palette, which arrived
// With the building's region
const buildingParts = createBuildingParts(building, regionPalettes as RegionPaletteMap).map(({ color, geometry }) => ({
  geometry: own(geometry),
  userData: createObjectSurfaceUserData(color),
}));
</script>

<template>
  <SceneGroup :position="[position.x, groundHeight + heightOffset, position.z]" :rotation="[0, rotation, 0]">
    <SceneMesh
      v-for="({ geometry, userData }, index) of buildingParts"
      :key="index"
      :geometry
      :material="partMaterial"
      :user-data
      is-casting-shadow
      is-receiving-shadow
    />
  </SceneGroup>
</template>
