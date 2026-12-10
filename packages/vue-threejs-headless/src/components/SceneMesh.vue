<script setup lang="ts">
import type { SceneTransform } from "#src/models/SceneTransform";

import { useSceneObject } from "#src/composables/useSceneObject";
import { SCENE_MESH_KEY } from "#src/internal/services/constants";
import { Mesh } from "three/webgpu";

// oxlint-disable-next-line no-restricted-imports -- exception: a mesh provides itself to its parts
import { provide } from "vue";

defineSlots<{ default: () => unknown }>();
const { isVisible = true, position, renderOrder, rotation, scale } = defineProps<SceneTransform>();
const mesh = new Mesh();
provide(SCENE_MESH_KEY, mesh);
useSceneObject(mesh, () => ({ isVisible, position, renderOrder, rotation, scale }));
</script>

<template>
  <slot />
</template>
