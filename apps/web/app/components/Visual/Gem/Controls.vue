<script setup lang="ts">
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { SceneCameraMissingError, useSceneContext, useSceneFrame, useSceneOwned } from "vue-threejs-headless";

interface Props {
  target: readonly [x: number, y: number, z: number];
}

const { target } = defineProps<Props>();
const { camera, renderer } = useSceneContext();
const { own } = useSceneOwned();
// The camera piece above mounts first and makes its camera the canvas's active one, so it is set by the time this runs
const activeCamera = camera.value;
if (!activeCamera) throw new SceneCameraMissingError();

// A fixed view that turns about its target only in azimuth: both polar limits sit at the horizon
const controls = own(new OrbitControls(activeCamera, renderer.domElement));
controls.enablePan = false;
controls.enableZoom = false;
controls.enableDamping = true;
controls.minPolarAngle = Math.PI / 2;
controls.maxPolarAngle = Math.PI / 2;
controls.target.set(...target);
useSceneFrame(() => {
  controls.update();
});
</script>

<template></template>
