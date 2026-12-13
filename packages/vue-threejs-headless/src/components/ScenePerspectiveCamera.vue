<script setup lang="ts">
import type { SceneTransform } from "#src/models/SceneTransform";

import { useSceneCamera } from "#src/composables/useSceneCamera";
import { PerspectiveCamera } from "three/webgpu";
import { watch } from "vue";

interface Props extends SceneTransform {
  far?: number | undefined;
  fov?: number | undefined;
  isVisible?: boolean | undefined;
  // Aimed once, when the piece mounts; a rotation given with it is not applied, and a camera a controller moves is not
  // Aimed again
  lookAt?: readonly [x: number, y: number, z: number] | undefined;
  near?: number | undefined;
}

const { far, fov, isVisible = true, lookAt, near, position, renderOrder, rotation, scale } = defineProps<Props>();
// The aspect is the canvas's, which the canvas sets on attach and on each resize
const camera = new PerspectiveCamera();
useSceneCamera(camera, () => ({ isVisible, position, renderOrder, rotation: lookAt ? undefined : rotation, scale }));
if (lookAt) camera.lookAt(...lookAt);
// The projection is rebuilt on each change of the lens, so a changed fov, near or far reaches the next frame
watch(
  () => [fov, near, far] as const,
  ([nextFov, nextNear, nextFar]) => {
    if (nextFov !== undefined) camera.fov = nextFov;
    if (nextNear !== undefined) camera.near = nextNear;
    if (nextFar !== undefined) camera.far = nextFar;
    camera.updateProjectionMatrix();
  },
  { immediate: true },
);
</script>

<template></template>
