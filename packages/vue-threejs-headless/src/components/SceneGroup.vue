<script setup lang="ts">
import type { SceneGroupProps } from "#src/models/SceneGroupProps";

import { useSceneGroup } from "#src/composables/useSceneGroup";
import { Group } from "three/webgpu";

defineSlots<{ default: () => unknown }>();
const { isVisible = true, position, renderOrder, rotation, scale, userData } = defineProps<SceneGroupProps>();
const group = new Group();
if (userData) group.userData = userData;
useSceneGroup(group, () => ({ isVisible, position, renderOrder, rotation, scale }));
</script>

<template>
  <slot />
</template>
