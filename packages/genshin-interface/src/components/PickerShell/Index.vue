<script setup lang="ts">
interface Props {
  // The gap between the picker's regions, in units
  gap: number;
  // The tallest the picker grows to before its lists scroll, in units
  maxHeight: number;
  // The picker's title, the action it is for, which also names the dialog to a reader
  title: string;
}
// The default slot holds the picker's options; the footer slot is the action row under them, drawn only when passed
defineSlots<{ default: () => unknown; footer?: () => unknown }>();
defineProps<Props>();
</script>

<template>
  <div class="picker-shell" role="dialog" aria-modal="true" :aria-label="title">
    <p class="title">{{ title }}</p>
    <slot />
    <div v-if="$slots.footer" class="footer">
      <slot name="footer" />
    </div>
  </div>
</template>

<style scoped>
.picker-shell {
  position: absolute;
  top: calc(var(--unit) * 120);
  left: calc(var(--unit) * 120);
  width: calc(var(--unit) * 640);
  display: flex;
  flex-direction: column;
  gap: calc(var(--unit) * v-bind(gap));
  max-height: calc(var(--unit) * v-bind(maxHeight));
  padding: calc(var(--unit) * 24);
  border-radius: calc(var(--unit) * 12);
  background: rgb(20 24 36 / 0.92);
  color: #ece3d8;
}

.title {
  margin: 0;
  font-size: calc(var(--unit) * 28);
  font-weight: 600;
}

/* The footer's controls sit at its right end, so a caller places none of its own */
.footer {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.picker-shell :deep(.caption) {
  opacity: 0.8;
}
</style>
