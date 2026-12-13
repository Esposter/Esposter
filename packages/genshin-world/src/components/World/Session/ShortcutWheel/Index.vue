<script setup lang="ts">
import HudShortcutWheel from "#src/components/Hud/ShortcutWheel/Index.vue";
import { useWorldShortcutWheelStore } from "#src/store/session/shortcutWheel";
import { useWorldTablesStore } from "#src/store/session/tables";
import { storeToRefs } from "pinia";

const worldShortcutWheelStore = useWorldShortcutWheelStore();
const { isShortcutWheelOpen, shortcutWheelPickedIndex } = storeToRefs(worldShortcutWheelStore);
const { shortcutWheelDirectionCount } = worldShortcutWheelStore;
const worldTablesStore = useWorldTablesStore();
const { gameText } = storeToRefs(worldTablesStore);
</script>

<template>
  <div v-if="isShortcutWheelOpen" class="shortcut-wheel">
    <HudShortcutWheel
      :direction-count="shortcutWheelDirectionCount"
      :game-text
      :picked-index="shortcutWheelPickedIndex"
    />
  </div>
</template>

<style scoped>
/* The shortcut wheel centred over the world, its size the shorter side of the view so it fits any window */
.shortcut-wheel {
  position: absolute;
  top: 50%;
  left: 50%;
  width: min(60dvh, 60vw);
  aspect-ratio: 1;
  pointer-events: none;
  transform: translate(-50%, -50%);
}
</style>
