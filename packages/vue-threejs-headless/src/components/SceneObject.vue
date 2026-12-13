<script setup lang="ts">
import type { SceneTransform } from "#src/models/SceneTransform";
import type { Object3D } from "three/webgpu";

import { useSceneObject } from "#src/composables/useSceneObject";

// A host's own object, attached as it is given and followed when it changes, since a ref or getter may yield it once
// It arrives. Its isVisible is undefined when absent, not the false a Boolean prop with no default is cast to, so the
// Object keeps the visibility its host gave it
interface Props extends SceneTransform {
  object: Object3D;
}

const { isVisible = undefined, object, position, renderOrder, rotation, scale } = defineProps<Props>();
useSceneObject(
  () => object,
  () => ({ isVisible, position, renderOrder, rotation, scale }),
);
</script>

<template></template>
