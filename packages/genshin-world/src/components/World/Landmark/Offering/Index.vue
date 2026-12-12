<script setup lang="ts">
import type { OfferingLandmark } from "#src/models/world/OfferingLandmark";
import type { ToonNodeMaterial } from "genshin-engine";

import {
  OFFERING_STAND_IN_COLOR,
  OFFERING_STAND_IN_HEIGHT,
  OFFERING_STAND_IN_RADIUS,
} from "#src/services/offering/constants";
import { createObjectSurfaceUserData } from "genshin-engine";
import { CapsuleGeometry } from "three";
import { SceneGroup, SceneMesh, useSceneOwned } from "vue-threejs-headless";

interface Props {
  // The world's ground at a point in its own coordinates, which the offering stands on
  getGroundHeight: (x: number, z: number) => number;
  landmark: OfferingLandmark;
  // The one material every landmark's part draws in, each in the surface its mesh carries
  partMaterial: ToonNodeMaterial;
}

const { getGroundHeight, landmark } = defineProps<Props>();
const { position } = landmark;
const groundHeight = getGroundHeight(position.x, position.z);
const { own } = useSceneOwned();
const geometry = own(
  new CapsuleGeometry(OFFERING_STAND_IN_RADIUS, OFFERING_STAND_IN_HEIGHT - OFFERING_STAND_IN_RADIUS * 2),
);
const userData = createObjectSurfaceUserData(OFFERING_STAND_IN_COLOR);
</script>

<template>
  <SceneGroup :position="[position.x, groundHeight, position.z]">
    <SceneMesh
      :geometry
      :material="partMaterial"
      :position="[0, OFFERING_STAND_IN_HEIGHT / 2, 0]"
      :user-data
      is-casting-shadow
      is-receiving-shadow
    />
  </SceneGroup>
</template>
