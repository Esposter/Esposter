<script setup lang="ts">
import { useSceneOwned } from "#src/composables/useSceneOwned";
import { injectSceneMesh } from "#src/internal/services/injectSceneMesh";
import { MeshStandardMaterial } from "three/webgpu";
import { onScopeDispose, watch } from "vue";

interface Props {
  color?: string | undefined;
}

const { color } = defineProps<Props>();
const { own } = useSceneOwned();
const mesh = injectSceneMesh();
const material = own(new MeshStandardMaterial());
const previousMaterial = mesh.material;
mesh.material = material;
// The mesh draws the material it drew before this piece mounted once the piece unmounts
onScopeDispose(() => {
  mesh.material = previousMaterial;
});
watch(
  () => color,
  (nextColor) => {
    if (nextColor !== undefined) material.color.set(nextColor);
  },
  { immediate: true },
);
</script>

<template></template>
