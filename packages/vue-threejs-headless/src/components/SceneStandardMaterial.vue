<script setup lang="ts">
import { injectSceneMesh } from "#src/internal/services/injectSceneMesh";
import { MeshStandardMaterial } from "three/webgpu";
import { onScopeDispose, watchEffect } from "vue";

interface Props {
  color?: string;
}

const props = defineProps<Props>();
const material = new MeshStandardMaterial();
injectSceneMesh().material = material;
watchEffect(() => {
  if (props.color !== undefined) material.color.set(props.color);
});
onScopeDispose(() => {
  material.dispose();
});
</script>

<template></template>
