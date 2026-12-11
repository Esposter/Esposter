<script setup lang="ts">
import type { MaterialSourcePlace } from "#src/models/wildlife/MaterialSourcePlace";
import type { LightUniforms } from "genshin-engine";
import type { DataTexture } from "three";

import { WILDLIFE_CAPACITY, WILDLIFE_COLOR } from "#src/services/wildlife/constants";
import { getCritterStandInPlaces } from "#src/services/wildlife/getCritterStandInPlaces";
import { composeHeadingMatrix } from "#src/services/world/composeHeadingMatrix";
import { useWorldGroundStore } from "#src/store/ground";
import { watchImmediate } from "@vueuse/core";
import { createCritterGeometry, createInstancedMesh, createToonMaterial } from "genshin-engine";
import { Matrix4, Vector3 } from "three";
import { computed } from "vue";
import { SceneObject, useSceneOwned } from "vue-threejs-headless";

interface Props {
  // The world's ground at a point in its own coordinates, which each stand-in stands on
  getGroundHeight: (x: number, z: number) => number;
  lightUniforms: LightUniforms;
  // The material sources in the world, the critters picked up whole, a picked one left out by the session
  materialSources: readonly MaterialSourcePlace[];
  rampTexture: DataTexture;
}

const { getGroundHeight, lightUniforms, materialSources, rampTexture } = defineProps<Props>();
// Every critter point is one stand-in of one instanced draw, stood on the ground until its species is fitted. The
// Stand-ins are written when the places change or the ground under them is given anew, not each frame, since the
// Critters stand still. The ground is given anew when the store replaces its height function, since the prop is the
// Same function for the store's whole life
const worldGroundStore = useWorldGroundStore();
const { getCurrentGroundHeight } = worldGroundStore;
const standInPlaces = computed(() => getCritterStandInPlaces(materialSources));
const { own } = useSceneOwned();
const critterMaterial = own(createToonMaterial({ color: WILDLIFE_COLOR, lightUniforms, rampTexture }));
const critterGeometry = own(createCritterGeometry());
const critterMesh = own(createInstancedMesh(critterGeometry, critterMaterial, WILDLIFE_CAPACITY));
critterMesh.frustumCulled = false;
const matrix = new Matrix4();
const point = new Vector3();

watchImmediate([standInPlaces, getCurrentGroundHeight], ([places]) => {
  let count = 0;
  for (const { position } of places) {
    if (count === WILDLIFE_CAPACITY) break;
    point.set(position.x, getGroundHeight(position.x, position.z), position.z);
    critterMesh.setMatrixAt(count, composeHeadingMatrix(matrix, point, 0));
    count += 1;
  }

  critterMesh.count = count;
  critterMesh.instanceMatrix.needsUpdate = true;
});
</script>

<template>
  <SceneObject :object="critterMesh" />
</template>
