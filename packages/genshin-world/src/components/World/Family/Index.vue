<script setup lang="ts">
import { Group } from "three";
import { useSceneGroup } from "vue-threejs-headless";

interface Props {
  // Whether the family's pieces are drawn, which a witness render's hidden kinds and the game's own exports turn off
  isVisible?: boolean | undefined;
  // The family a witness render draws ours of, marked on the group the pieces beneath it sit in
  userData: Record<string, unknown>;
}

defineSlots<{ default: () => unknown }>();
const { isVisible = true, userData } = defineProps<Props>();
// Each family's pieces sit in a group of their own, marked with the family, which provides itself to the pieces beneath
// It
const group = new Group();
group.userData = userData;
useSceneGroup(group, () => ({ isVisible }));
</script>

<template>
  <slot />
</template>
