<script setup lang="ts">
import type { SceneTransform } from "#src/models/SceneTransform";

import { useSceneCamera } from "#src/composables/useSceneCamera";
import { useSceneTransform } from "#src/composables/useSceneTransform";
import { PerspectiveCamera } from "three/webgpu";
import { watchEffect } from "vue";

interface Props extends SceneTransform {
  far?: number;
  fov?: number;
  // Aimed once, when the piece mounts; a rotation given with it is not applied, and a camera a controller moves is not
  // Aimed again
  lookAt?: readonly [x: number, y: number, z: number];
  near?: number;
}

const { far, fov, lookAt, near, position, renderOrder, rotation, scale, visible = true } = defineProps<Props>();
// The aspect is the canvas's, which the canvas sets on attach and on each resize
const camera = new PerspectiveCamera();
useSceneCamera(camera);
useSceneTransform(camera, () => ({ position, renderOrder, rotation: lookAt ? undefined : rotation, scale, visible }));
if (lookAt) camera.lookAt(...lookAt);
// The projection is rebuilt on each change of the lens, so a changed fov, near or far reaches the next frame
watchEffect(() => {
  if (fov !== undefined) camera.fov = fov;
  if (near !== undefined) camera.near = near;
  if (far !== undefined) camera.far = far;
  camera.updateProjectionMatrix();
});
</script>

<template></template>
