<script setup lang="ts">
import type { SceneTransform } from "#src/models/SceneTransform";
import type { BufferGeometry, Material } from "three/webgpu";

import { useSceneObject } from "#src/composables/useSceneObject";
import { SCENE_MESH_KEY } from "#src/internal/services/constants";
import { Mesh } from "three/webgpu";

// oxlint-disable-next-line no-restricted-imports -- exception: a mesh provides itself to its parts
import { provide, watch } from "vue";

// The geometry and material a mesh draws when they are handed in, rather than made by a child piece. The mesh draws
// Them as they arrive and as they change, and never disposes either: the one that handed them owns them
interface Props extends SceneTransform {
  geometry?: BufferGeometry | undefined;
  material?: Material | undefined;
}

defineSlots<{ default: () => unknown }>();
const { geometry, isVisible = true, material, position, renderOrder, rotation, scale } = defineProps<Props>();
const mesh = new Mesh();
// A handed resource that is withdrawn falls back to the mesh's own, so the mesh stops drawing what it no longer holds
const { geometry: ownGeometry, material: ownMaterial } = mesh;
watch(
  () => geometry,
  (next) => {
    mesh.geometry = next ?? ownGeometry;
  },
  { immediate: true },
);
watch(
  () => material,
  (next) => {
    mesh.material = next ?? ownMaterial;
  },
  { immediate: true },
);
provide(SCENE_MESH_KEY, mesh);
useSceneObject(mesh, () => ({ isVisible, position, renderOrder, rotation, scale }));
</script>

<template>
  <slot />
</template>
