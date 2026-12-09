<script setup lang="ts">
import type { SceneTransform } from "#src/models/SceneTransform";

import { useSceneObject } from "#src/composables/useSceneObject";
import { useSceneTransform } from "#src/composables/useSceneTransform";
import { SCENE_MESH_KEY } from "#src/internal/services/constants";
import { Mesh } from "three/webgpu";

// oxlint-disable-next-line no-restricted-imports -- exception: a mesh provides itself to its parts
import { provide } from "vue";

defineSlots<{ default: () => unknown }>();
const { position, renderOrder, rotation, scale, visible = true } = defineProps<SceneTransform>();
const mesh = new Mesh();
provide(SCENE_MESH_KEY, mesh);
useSceneObject(mesh);
useSceneTransform(mesh, () => ({ position, renderOrder, rotation, scale, visible }));
</script>

<template>
  <slot />
</template>
