<script setup lang="ts">
import type { WindriseStatue } from "#src/models/windrise/WindriseStatue";
import type { WindriseSurfaces } from "#src/models/windrise/WindriseSurfaces";
import type { StatueLandmark } from "#src/models/world/StatueLandmark";
import type { ToonNodeMaterial } from "genshin-engine";

import { getWindrisePartDetail } from "#src/services/windrise/getWindrisePartDetail";
import { createObjectSurfaceUserData, createStatueGeometries } from "genshin-engine";
import { SceneGroup, SceneMesh, useSceneOwned } from "vue-threejs-headless";

interface Props {
  // The world's ground at a point in its own coordinates, which the statue stands on
  getGroundHeight: (x: number, z: number) => number;
  landmark: StatueLandmark;
  // The one material every landmark's part draws in, each in the surface its mesh carries
  partMaterial: ToonNodeMaterial;
  // The statue's parts and the sections of their shafts
  statue: WindriseStatue;
  // The families' surfaces, the statue's giving each of its parts its detail
  surfaces: WindriseSurfaces;
}

const { getGroundHeight, landmark, statue, surfaces } = defineProps<Props>();
const { heightOffset, position, rotation } = landmark;
const groundHeight = getGroundHeight(position.x, position.z);
const { own } = useSceneOwned();
// Each part of the statue is drawn in the colours its stacks carry, read off its export mesh's textures where each of
// Their vertices stands, unscaled, and in its own detail
const statueParts = Object.entries(createStatueGeometries(statue.parts)).map(([part, geometry]) => ({
  geometry: own(geometry),
  userData: createObjectSurfaceUserData(0xffffff, getWindrisePartDetail(surfaces.Statue, part)),
}));
</script>

<template>
  <SceneGroup :position="[position.x, groundHeight + heightOffset, position.z]" :rotation="[0, rotation, 0]">
    <SceneMesh
      v-for="({ geometry, userData }, index) of statueParts"
      :key="index"
      :geometry
      :material="partMaterial"
      :user-data
      is-casting-shadow
      is-receiving-shadow
    />
  </SceneGroup>
</template>
