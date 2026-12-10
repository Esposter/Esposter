<script setup lang="ts">
import type { Object3D } from "three/webgpu";

import { SCENE_PARENT_KEY } from "#src/internal/services/constants";

// oxlint-disable-next-line no-restricted-imports -- exception: a root provides its object to the pieces beneath it
import { provide } from "vue";

// A root makes an object other than the canvas's scene the parent its pieces attach to, such as a scene the canvas does
// Not draw. It attaches nothing itself, and reads its object once at setup, so the object it is given does not change
interface Props {
  object: Object3D;
}

defineSlots<{ default: () => unknown }>();
const { object } = defineProps<Props>();
provide(SCENE_PARENT_KEY, object);
</script>

<template>
  <slot />
</template>
