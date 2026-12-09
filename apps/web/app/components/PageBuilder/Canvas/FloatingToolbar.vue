<script setup lang="ts">
interface Props {
  // Where the toolbar's top left sits in the app's document, placed by the canvas above its node or below it
  position: { left: number; top: number };
}

defineSlots<{ default: () => unknown }>();
defineProps<Props>();
</script>

<template>
  <div p-1 ui-raised flex gap-1 fixed :style="{ left: `${position.left}px`, top: `${position.top}px` }">
    <slot />
  </div>
</template>
