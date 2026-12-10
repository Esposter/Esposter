<script setup lang="ts">
import type { SceneTransform } from "#src/models/SceneTransform";

import { useSceneGroup } from "#src/composables/useSceneGroup";
import { Group } from "three/webgpu";

defineSlots<{ default: () => unknown }>();
const { isVisible = true, position, renderOrder, rotation, scale } = defineProps<SceneTransform>();
const group = new Group();
useSceneGroup(group, () => ({ isVisible, position, renderOrder, rotation, scale }));
</script>

<template>
  <slot />
</template>
