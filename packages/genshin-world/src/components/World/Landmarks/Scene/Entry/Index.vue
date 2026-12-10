<script setup lang="ts">
import { Group } from "three";
import { useSceneGroup } from "vue-threejs-headless";

interface Props {
  // Whether the landmark is drawn, which the witness render's hidden kinds and the game's own exports turn off
  isVisible: boolean;
  // The family a witness render draws ours of, marked on the landmark's group
  userData: Record<string, unknown>;
}

defineSlots<{ default: () => unknown }>();
const { isVisible, userData } = defineProps<Props>();
// Each landmark's pieces sit in a group of their own, marked with its family, which provides itself to the pieces
// Beneath it
const group = new Group();
group.userData = userData;
useSceneGroup(group, () => ({ isVisible }));
</script>

<template>
  <slot />
</template>
