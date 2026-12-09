<script setup lang="ts">
import type { SceneTransform } from "#src/models/SceneTransform";

import { useSceneObject } from "#src/composables/useSceneObject";
import { useSceneTransform } from "#src/composables/useSceneTransform";
import { DirectionalLight } from "three/webgpu";
import { watchEffect } from "vue";

interface Props extends SceneTransform {
  intensity?: number;
}

const { intensity, position, renderOrder, rotation, scale, visible = true } = defineProps<Props>();
const light = new DirectionalLight(undefined, intensity);
useSceneObject(light, { owned: [light.shadow] });
useSceneTransform(light, () => ({ position, renderOrder, rotation, scale, visible }));
watchEffect(() => {
  if (intensity !== undefined) light.intensity = intensity;
});
</script>

<template></template>
