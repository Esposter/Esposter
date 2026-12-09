<script setup lang="ts">
import { useSceneObject } from "#src/composables/useSceneObject";
import { AmbientLight } from "three/webgpu";
import { watchEffect } from "vue";

interface Props {
  intensity?: number;
}

const { intensity } = defineProps<Props>();
const light = new AmbientLight(undefined, intensity);
useSceneObject(light);
watchEffect(() => {
  if (intensity !== undefined) light.intensity = intensity;
});
</script>

<template></template>
