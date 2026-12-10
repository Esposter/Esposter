<script setup lang="ts">
import type { SceneTransform } from "#src/models/SceneTransform";
import type { Object3D } from "three/webgpu";

import { useSceneObject } from "#src/composables/useSceneObject";

// A host's own object: a changed object is a changed key, since the piece attaches the one it was given
interface Props extends SceneTransform {
  object: Object3D;
}

const { isVisible = true, object, position, renderOrder, rotation, scale } = defineProps<Props>();
useSceneObject(object, () => ({ isVisible, position, renderOrder, rotation, scale }));
</script>

<template></template>
