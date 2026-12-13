<script setup lang="ts">
import type { Group } from "three";

import { useSceneGroup } from "vue-threejs-headless";

interface Props {
  // The floating origin's group, which it moves itself in the frame the camera shifts
  group: Group;
}

const { group } = defineProps<Props>();
defineSlots<{ default: () => unknown }>();
// Everything placed in the world's own coordinates is inside this group. It is attached here rather than given its
// Position as a prop, which would be applied after the frame's draw and leave one frame with the camera shifted alone
useSceneGroup(group);
</script>

<template>
  <slot />
</template>
