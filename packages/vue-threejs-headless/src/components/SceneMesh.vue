<script setup lang="ts">
import type { SceneTransform } from "#src/models/SceneTransform";
import type { Material } from "three/webgpu";

import { useSceneObject } from "#src/composables/useSceneObject";
import { useSceneOwned } from "#src/composables/useSceneOwned";
import { SCENE_MESH_KEY } from "#src/internal/services/constants";
import { BufferGeometry, Mesh, MeshBasicMaterial } from "three/webgpu";

// oxlint-disable-next-line no-restricted-imports -- exception: a mesh provides itself to its parts
import { provide, watch } from "vue";

// The geometry, material, shadows and user data a mesh draws with when they are handed in, rather than made by a child
// Piece. The mesh draws them as they arrive and as they change, and never disposes the geometry or material handed in.
// The caller that handed them owns them
interface Props extends SceneTransform {
  geometry?: BufferGeometry | undefined;
  isCastingShadow?: true | undefined;
  isReceivingShadow?: true | undefined;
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
const { own } = useSceneOwned();
// The mesh's own geometry and material, which it draws when none is handed in. The piece made them, so it disposes them
const ownGeometry = own(new BufferGeometry());
const ownMaterial = own(new MeshBasicMaterial());
const mesh = new Mesh<BufferGeometry, Material>(ownGeometry, ownMaterial);
const { userData: ownUserData } = mesh;
// A handed resource that is withdrawn falls back to the mesh's own, so the mesh stops drawing what it no longer holds.
// Each is watched on its own, so a change to one writes only its own field
watch(
  () => geometry,
  (nextGeometry) => {
    mesh.geometry = nextGeometry ?? ownGeometry;
  },
  { immediate: true },
);
watch(
  () => material,
  (nextMaterial) => {
    mesh.material = nextMaterial ?? ownMaterial;
  },
  { immediate: true },
);
watch(
  () => userData,
  (nextUserData) => {
    mesh.userData = nextUserData ?? ownUserData;
  },
  { immediate: true },
);
watch(
  () => ({ isCasting: isCastingShadow, isReceiving: isReceivingShadow }),
  ({ isCasting, isReceiving }) => {
    mesh.castShadow = isCasting === true;
    mesh.receiveShadow = isReceiving === true;
  },
  { immediate: true },
);
provide(SCENE_MESH_KEY, mesh);
useSceneObject(mesh, () => ({ isVisible, position, renderOrder, rotation, scale }));
</script>

<template>
  <slot />
</template>
