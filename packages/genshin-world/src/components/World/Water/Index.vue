<script setup lang="ts">
import type { FogUniforms, LightUniforms, SkyUniforms, WaterUniforms } from "genshin-engine";

import { WATER_SURFACE_SIZE } from "#src/services/constants";
import {
  createUnderwaterFogState,
  createWaterFlowUniforms,
  createWaterMaterial,
  updateUnderwaterFog,
} from "genshin-engine";
import { Mesh, PlaneGeometry, Vector3 } from "three";
import { useSceneFrame, useSceneObject, useSceneOwned } from "vue-threejs-headless";

interface Props {
  fogUniforms: FogUniforms;
  lightUniforms: LightUniforms;
  // The world coordinate the scene's origin stands on, which the floating origin moves
  origin: Vector3;
  skyUniforms: SkyUniforms;
  waterUniforms: WaterUniforms;
}

const { fogUniforms, lightUniforms, origin, skyUniforms, waterUniforms } = defineProps<Props>();
// One square of water at the region's level, kept under the camera, so every sea and lake the ground dips beneath
// Shows through it and the ground hides it everywhere else: one draw for all of them
const { own } = useSceneOwned();
const waterGeometry = own(new PlaneGeometry(WATER_SURFACE_SIZE, WATER_SURFACE_SIZE).rotateX(-Math.PI / 2));
const waterMaterial = own(createWaterMaterial(lightUniforms, skyUniforms, waterUniforms, createWaterFlowUniforms()));
const water = new Mesh(waterGeometry, waterMaterial);
useSceneObject(water);
const underwaterFogState = createUnderwaterFogState();
const eye = new Vector3();
// After the sky, whose fog colour the water's replaces while the eye is under the surface
useSceneFrame(({ camera }) => {
  if (!camera) return;
  eye.copy(camera.position).add(origin);
  water.position.set(Math.round(eye.x), waterUniforms.level.value, Math.round(eye.z));
  updateUnderwaterFog(eye.y, waterUniforms, fogUniforms, underwaterFogState);
});
</script>

<template></template>
