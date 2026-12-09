<script setup lang="ts">
import type { SceneTransform } from "#src/models/SceneTransform";

import { useSceneGroup } from "#src/composables/useSceneGroup";
import { useSceneTransform } from "#src/composables/useSceneTransform";
import { Group } from "three/webgpu";

defineSlots<{ default: () => unknown }>();
const { position, renderOrder, rotation, scale, visible = true } = defineProps<SceneTransform>();
const group = new Group();
useSceneGroup(group);
useSceneTransform(group, () => ({ position, renderOrder, rotation, scale, visible }));
</script>

<template>
  <slot />
</template>
