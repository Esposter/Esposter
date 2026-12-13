<script setup lang="ts">
import type { SceneGroupProps } from "#src/models/SceneGroupProps";

import { useSceneGroup } from "#src/composables/useSceneGroup";
import { Group } from "three/webgpu";
import { watch } from "vue";

defineSlots<{ default: () => unknown }>();
const { isVisible = true, position, renderOrder, rotation, scale, userData } = defineProps<SceneGroupProps>();
const group = new Group();
// A withdrawn user data falls back to the group's own, which the group is made with
const { userData: ownUserData } = group;
watch(
  () => userData,
  (nextUserData) => {
    group.userData = nextUserData ?? ownUserData;
  },
  { immediate: true },
);
useSceneGroup(group, () => ({ isVisible, position, renderOrder, rotation, scale }));
</script>

<template>
  <slot />
</template>
