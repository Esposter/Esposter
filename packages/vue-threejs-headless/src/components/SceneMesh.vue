<script setup lang="ts">
import type { SceneTransform } from "#src/models/SceneTransform";
import type { BufferGeometry, Material } from "three/webgpu";

import { useSceneObject } from "#src/composables/useSceneObject";
import { SCENE_MESH_KEY } from "#src/internal/services/constants";
import { Mesh } from "three/webgpu";

// oxlint-disable-next-line no-restricted-imports -- exception: a mesh provides itself to its parts
import { provide, watch } from "vue";

// The geometry, material, shadows and user data a mesh draws with when they are handed in, rather than made by a child
// Piece. The mesh draws them as they arrive and as they change, and never disposes the geometry or material: the one
// That handed them owns them
interface Props extends SceneTransform {
  geometry?: BufferGeometry | undefined;
  isCastingShadow?: boolean;
  isReceivingShadow?: boolean;
  material?: Material | undefined;
  userData?: Record<string, unknown> | undefined;
}

defineSlots<{ default: () => unknown }>();
const {
  geometry,
  isCastingShadow,
  isReceivingShadow,
  isVisible = true,
  material,
  position,
  renderOrder,
  rotation,
  scale,
  userData,
} = defineProps<Props>();
const mesh = new Mesh();
// A handed resource that is withdrawn falls back to the mesh's own, so the mesh stops drawing what it no longer holds
const { geometry: ownGeometry, material: ownMaterial, userData: ownUserData } = mesh;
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
watch(
  () => userData,
  (next) => {
    mesh.userData = next ?? ownUserData;
  },
  { immediate: true },
);
watch(
  () => ({ isCasting: isCastingShadow, isReceiving: isReceivingShadow }),
  ({ isCasting, isReceiving }) => {
    mesh.castShadow = isCasting;
    mesh.receiveShadow = isReceiving;
  },
  { immediate: true },
);
provide(SCENE_MESH_KEY, mesh);
useSceneObject(mesh, () => ({ isVisible, position, renderOrder, rotation, scale }));
</script>

<template>
  <slot />
</template>
