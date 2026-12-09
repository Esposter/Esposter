<script setup lang="ts">
import type { SceneTransform } from "#src/models/SceneTransform";

import { useSceneObject } from "#src/composables/useSceneObject";
import { useSceneTransform } from "#src/composables/useSceneTransform";
import { DirectionalLight } from "three/webgpu";
import { watchEffect } from "vue";

interface Props extends SceneTransform {
  intensity?: number;
}

const props = defineProps<Props>();
const light = new DirectionalLight(undefined, props.intensity);
useSceneObject(light);
useSceneTransform(light, () => props);
watchEffect(() => {
  if (props.intensity !== undefined) light.intensity = props.intensity;
});
</script>

<template></template>
