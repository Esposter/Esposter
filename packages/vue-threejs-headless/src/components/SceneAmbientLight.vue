<script setup lang="ts">
import { useSceneObject } from "#src/composables/useSceneObject";
import { AmbientLight } from "three/webgpu";
import { watchEffect } from "vue";

interface Props {
  intensity?: number;
}

const props = defineProps<Props>();
const light = new AmbientLight(undefined, props.intensity);
useSceneObject(light);
watchEffect(() => {
  if (props.intensity !== undefined) light.intensity = props.intensity;
});
</script>

<template></template>
