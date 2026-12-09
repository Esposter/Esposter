<script setup lang="ts">
import { injectSceneMesh } from "#src/internal/services/injectSceneMesh";
import { ownSceneResources } from "#src/internal/services/ownSceneResources";
import { MeshStandardMaterial } from "three/webgpu";
import { watchEffect } from "vue";

interface Props {
  color?: string;
}

const { color } = defineProps<Props>();
const material = new MeshStandardMaterial();
injectSceneMesh().material = material;
watchEffect(() => {
  if (color !== undefined) material.color.set(color);
});
ownSceneResources([material]);
</script>

<template></template>
