<script setup lang="ts">
import type { LandmarkArrival } from "#src/models/world/LandmarkArrival";
import type { ToonNodeMaterial } from "genshin-engine";

import { createObjectSurfaceUserData } from "genshin-engine";
import { BoxGeometry } from "three";
import { SceneGroup, SceneMesh, useSceneOwned } from "vue-threejs-headless";

interface Props {
  arrival: LandmarkArrival;
  color: string;
  // The world's ground at a point in its own coordinates, which the pillar stands on
  getGroundHeight: (x: number, z: number) => number;
  height: number;
  // The one material every landmark's part draws in, each in the surface its mesh carries
  partMaterial: ToonNodeMaterial;
  width: number;
}

const { arrival, color, getGroundHeight, height, width } = defineProps<Props>();
const groundHeight = getGroundHeight(arrival.position.x, arrival.position.z);
const { own } = useSceneOwned();
const geometry = own(new BoxGeometry(width, height, width));
const userData = createObjectSurfaceUserData(color);
</script>

<template>
  <SceneGroup
    :position="[arrival.position.x, groundHeight + arrival.heightOffset, arrival.position.z]"
    :rotation="[0, arrival.rotation, 0]"
  >
    <SceneMesh
      :geometry
      :material="partMaterial"
      :position="[0, height / 2, 0]"
      :user-data
      is-casting-shadow
      is-receiving-shadow
    />
  </SceneGroup>
</template>
