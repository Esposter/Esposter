<script setup lang="ts">
import type { WeaponShape } from "#src/models/weapon/WeaponShape";

import { computeWeaponModelPose } from "#src/services/weapon/computeWeaponModelPose";
import { WEAPON_MODEL_READY_FRAME_COUNT, WEAPON_MODEL_TILT_DEGREES } from "#src/services/weapon/constants";
import { WINDRISE_RAMP_OPTIONS } from "#src/services/windrise/constants";
import { createLightUniforms, createRampTexture, createStacksGeometry, createToonMaterial } from "genshin-engine";
import { Box3, MathUtils } from "three";
import { SceneGroup, SceneMesh, useSceneFrame, useSceneOwned } from "vue-threejs-headless";

interface Props {
  // The share of the frame's height the weapon's longest side spans
  lengthShare: number;
  // The weapon's fitted shape, read once: another weapon mounts another model
  weaponShape: WeaponShape;
}

const { lengthShare, weaponShape } = defineProps<Props>();
const emit = defineEmits<{ drawn: [] }>();
const { own } = useSceneOwned();
const material = own(
  createToonMaterial({
    isVertexColors: true,
    lightUniforms: createLightUniforms(),
    rampTexture: own(createRampTexture(WINDRISE_RAMP_OPTIONS)),
  }),
);
const geometry = own(createStacksGeometry(weaponShape.stacks));
geometry.computeBoundingBox();
const box = geometry.boundingBox ?? new Box3();
const { offset, position, scale } = computeWeaponModelPose(box, lengthShare);
// The mesh lies along its own z, its tip on the negative side and its flat facing y. It is turned upright with the tip
// Down, then swung in the plane of the screen
const rotation: [number, number, number] = [-Math.PI / 2, MathUtils.degToRad(WEAPON_MODEL_TILT_DEGREES), 0];
let frameCount = 0;
useSceneFrame(() => {
  frameCount++;
  if (frameCount === WEAPON_MODEL_READY_FRAME_COUNT) emit("drawn");
});
</script>

<template>
  <SceneGroup :position :rotation :scale="[scale, scale, scale]">
    <SceneMesh :geometry :material :position="offset" />
  </SceneGroup>
</template>
