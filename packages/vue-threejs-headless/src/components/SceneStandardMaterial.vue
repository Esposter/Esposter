<script setup lang="ts">
import { useSceneOwned } from "#src/composables/useSceneOwned";
import { injectSceneMesh } from "#src/internal/services/injectSceneMesh";
import { MeshStandardMaterial } from "three/webgpu";
import { watchEffect } from "vue";

interface Props {
  color?: string;
}

const { color } = defineProps<Props>();
const { own } = useSceneOwned();
const material = own(new MeshStandardMaterial());
injectSceneMesh().material = material;
watchEffect(() => {
  if (color !== undefined) material.color.set(color);
});
</script>

<template></template>
