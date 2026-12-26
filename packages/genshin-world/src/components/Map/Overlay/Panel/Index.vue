<script setup lang="ts">
import type { GameText } from "genshin-text";

import {
  GAME_CREAM,
  GAME_INK,
  INTERACTION_HOVER_DURATION,
  INTERACTION_REST_DURATION,
} from "genshin-interface/constants";
import { GameTextKey } from "genshin-text";
import { onBeforeUnmount, onMounted, useTemplateRef } from "vue";

interface Props {
  gameText: GameText;
  // What the panel is of, which its header says
  title: string;
}

defineSlots<{ default: () => unknown }>();
defineProps<Props>();
const emit = defineEmits<{ close: [] }>();
const closeButton = useTemplateRef("closeButton");
// What was pressed to open the panel. Focus moves into the panel while it is open, and back once it is gone
let opener: Element | null = null;
onMounted(() => {
  opener = window.document.activeElement;
  closeButton.value?.focus();
});
onBeforeUnmount(() => {
  if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
});
</script>

<template>
  <!-- The map's right-hand sidebar, which holds what was chosen on it: one landmark, several that stand together, or
    the regions -->
  <section class="panel" :aria-label="title">
    <header class="header">
      <h2 class="title">{{ title }}</h2>
      <button
        ref="closeButton"
        class="close"
        type="button"
        :aria-label="gameText[GameTextKey.Back]"
        @click="emit('close')"
      >
        <svg viewBox="-1 -1 2 2" aria-hidden="true">
          <path d="M -0.7 -0.7 L 0.7 0.7 M 0.7 -0.7 L -0.7 0.7" />
        </svg>
      </button>
    </header>
    <div class="body">
      <slot />
    </div>
  </section>
</template>

<style scoped>
/* Provisional: the teleport panel as the game's right-hand sidebar, measured off the captured PC waypoint clip
   (`captures/yt-Mhw53PsdhKI-waypoint.webm`, the Indonesian client): its header of 72 units, its place strip and its
   Teleport button 40 units off the bottom. The colours are estimated off that frame */
.panel {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  display: flex;
  width: calc(var(--unit) * 490);
  flex-direction: column;
  background: #efe9db;
  color: #3d4152;
}

.header {
  display: flex;
  height: calc(var(--unit) * 72);
  align-items: center;
  justify-content: space-between;
  padding: 0 calc(var(--unit) * 18) 0 calc(var(--unit) * 46);
  background: #3d4152;
  color: #f1e8cf;
}

.title {
  margin: 0;
  font-size: calc(var(--unit) * 30);
  font-weight: normal;
}

/* Its cross is stroked in the text's colour, and lit as a Disc is: hovered or focused, a navy disc behind it, and
   pressed, the disc cream with the cross ink. Provisional, as the map hover clip in the roadmap's References sought
   list has yet to show the close lit */
.close {
  display: grid;
  width: calc(var(--unit) * 36);
  height: calc(var(--unit) * 36);
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: none;
  color: inherit;
  transition: background-color v-bind(INTERACTION_REST_DURATION);
}

.close svg {
  width: 100%;
  height: 100%;
  fill: none;
  stroke: currentColor;
  stroke-width: 0.26;
}

.close:is(:focus-visible, [data-interaction-state="Hover"] *) {
  background: rgb(30 49 63 / 0.5);
  transition-duration: v-bind(INTERACTION_HOVER_DURATION);
}

@media (hover: hover) {
  .close:hover {
    background: rgb(30 49 63 / 0.5);
    transition-duration: v-bind(INTERACTION_HOVER_DURATION);
  }
}

.close:is(:active, [data-pressed], [data-interaction-state="Pressed"] *) {
  background: v-bind(GAME_CREAM);
  color: v-bind(GAME_INK);
  transition-duration: 0s;
}

.body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: calc(var(--unit) * 8);
  min-height: 0;
  margin: calc(var(--unit) * 24) calc(var(--unit) * 14) calc(var(--unit) * 40);
  overflow-y: auto;
}
</style>
