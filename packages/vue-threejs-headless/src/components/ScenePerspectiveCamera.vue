<script setup lang="ts">
import type { SceneTransform } from "#src/models/SceneTransform";

import { useSceneCamera } from "#src/composables/useSceneCamera";
import { useSceneTransform } from "#src/composables/useSceneTransform";
import { PerspectiveCamera } from "three/webgpu";

interface Props extends SceneTransform {
  far?: number;
  fov?: number;
  // Aimed once, when the piece mounts; a camera a controller moves is not aimed again
  lookAt?: readonly [x: number, y: number, z: number];
  near?: number;
}

const props = withDefaults(defineProps<Props>(), { visible: true });
// The aspect is the canvas's, which the canvas sets on attach and on each resize
const camera = new PerspectiveCamera(props.fov, undefined, props.near, props.far);
useSceneCamera(camera);
useSceneTransform(camera, () => props);
if (props.lookAt) camera.lookAt(...props.lookAt);
</script>

<template></template>
