<script setup lang="ts">
import { useSceneObject } from "#src/composables/useSceneObject";
import { AmbientLight } from "three/webgpu";
import { watch } from "vue";

interface Props {
  intensity?: number | undefined;
}

const { intensity } = defineProps<Props>();
const light = new AmbientLight(undefined, intensity);
useSceneObject(light);
watch(
  () => intensity,
  (nextIntensity) => {
    if (nextIntensity !== undefined) light.intensity = nextIntensity;
  },
  { immediate: true },
);
</script>

<template></template>
