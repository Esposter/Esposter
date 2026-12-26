<script setup lang="ts">
import type { BaseLandmark } from "#src/models/world/BaseLandmark";
import type { LandmarkPillar } from "#src/models/world/LandmarkPillar";
import type { ToonNodeMaterial } from "genshin-engine";

import LandmarkPart from "#src/components/World/Landmark/Part/Index.vue";
import { BoxGeometry } from "three";
import { SceneGroup, useSceneOwned } from "vue-threejs-headless";

interface Props {
  // The world's ground at a point in its own coordinates, which the pillar stands on
  getGroundHeight: (x: number, z: number) => number;
  landmark: Pick<BaseLandmark, "heightOffset" | "position" | "rotation">;
  // The one material every landmark's part draws in, each in the surface its mesh carries
  partMaterial: ToonNodeMaterial;
  pillar: LandmarkPillar;
}

const { getGroundHeight, landmark, pillar } = defineProps<Props>();
const { heightOffset, position, rotation } = landmark;
const groundHeight = getGroundHeight(position.x, position.z);
const { own } = useSceneOwned();
const geometry = own(new BoxGeometry(pillar.width, pillar.height, pillar.width));
</script>

<template>
  <SceneGroup :position="[position.x, groundHeight + heightOffset, position.z]" :rotation="[0, rotation, 0]">
    <LandmarkPart :color="pillar.color" :geometry :material="partMaterial" :position="[0, pillar.height / 2, 0]" />
  </SceneGroup>
</template>
