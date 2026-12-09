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

const props = withDefaults(defineProps<Props>(), { visible: true });
// The aspect is the canvas's, which the canvas sets on attach and on each resize
const camera = new PerspectiveCamera();
useSceneCamera(camera);
useSceneTransform(camera, () => (props.lookAt ? { ...props, rotation: undefined } : props));
if (props.lookAt) camera.lookAt(...props.lookAt);
// The projection is rebuilt on each change of the lens, so a changed fov, near or far reaches the next frame
watchEffect(() => {
  if (props.fov !== undefined) camera.fov = props.fov;
  if (props.near !== undefined) camera.near = props.near;
  if (props.far !== undefined) camera.far = props.far;
  camera.updateProjectionMatrix();
});
</script>

<template></template>
