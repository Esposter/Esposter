<script setup lang="ts">
import type { SceneTransform } from "#src/models/SceneTransform";

import { useSceneObject } from "#src/composables/useSceneObject";
import { useSceneOwned } from "#src/composables/useSceneOwned";
import { DirectionalLight } from "three/webgpu";
import { watch } from "vue";

interface Props extends SceneTransform {
  intensity?: number | undefined;
  isVisible?: boolean | undefined;
}

const { intensity, isVisible = true, position, renderOrder, rotation, scale } = defineProps<Props>();
const { own } = useSceneOwned();
const light = new DirectionalLight(undefined, intensity);
useSceneObject(light, () => ({ isVisible, position, renderOrder, rotation, scale }));
own(light.shadow);
watch(
  () => intensity,
  (nextIntensity) => {
    if (nextIntensity !== undefined) light.intensity = nextIntensity;
  },
  { immediate: true },
);
</script>

<template></template>
