<script setup lang="ts">
import type { SceneTransform } from "#src/models/SceneTransform";

import { useSceneObject } from "#src/composables/useSceneObject";
import { useSceneOwned } from "#src/composables/useSceneOwned";
import { DirectionalLight } from "three/webgpu";
import { watchEffect } from "vue";

interface Props extends SceneTransform {
  intensity?: number;
}

const { intensity, isVisible = true, position, renderOrder, rotation, scale } = defineProps<Props>();
const { own } = useSceneOwned();
const light = new DirectionalLight(undefined, intensity);
useSceneObject(light, () => ({ isVisible, position, renderOrder, rotation, scale }));
own(light.shadow);
watchEffect(() => {
  if (intensity !== undefined) light.intensity = intensity;
});
</script>

<template></template>
