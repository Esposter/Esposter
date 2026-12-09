<script setup lang="ts">
import type { SceneTransform } from "#src/models/SceneTransform";
import type { Object3D } from "three/webgpu";

import { useSceneObject } from "#src/composables/useSceneObject";
import { useSceneTransform } from "#src/composables/useSceneTransform";

// A host's own object: a changed object is a changed key, since the piece attaches the one it was given
interface Props extends SceneTransform {
  object: Object3D;
}

const { object, position, renderOrder, rotation, scale, visible = true } = defineProps<Props>();
useSceneObject(object);
useSceneTransform(object, () => ({ position, renderOrder, rotation, scale, visible }));
</script>

<template></template>
