<script setup lang="ts">
import type { SceneTransform } from "#src/models/SceneTransform";

import { useSceneGroup } from "#src/composables/useSceneGroup";
import { useSceneTransform } from "#src/composables/useSceneTransform";
import { Group } from "three/webgpu";

const props = withDefaults(defineProps<SceneTransform>(), { visible: true });
const group = new Group();
useSceneGroup(group);
useSceneTransform(group, () => props);
</script>

<template>
  <slot />
</template>
