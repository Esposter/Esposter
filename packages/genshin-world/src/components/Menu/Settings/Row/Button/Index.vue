<script setup lang="ts">
import { GameButton, GameButtonKind } from "genshin-interface";

interface Props {
  // Whether the button takes no press, as an action or a choice does
  disabled?: true | undefined;
  // Whether the button draws an action's go mark in place of the caret
  isAction?: true | undefined;
}
// The aria attributes a row sets fall through to the button, so an absent aria-expanded is left off rather than set
// False
defineSlots<{ default: () => unknown }>();
defineProps<Props>();
const emit = defineEmits<{ click: [] }>();
</script>

<template>
  <GameButton class="choice" :disabled :kind="GameButtonKind.Row" tip="" @click="emit('click')">
    <svg
      v-for="isFaint of [false, true]"
      :key="String(isFaint)"
      class="star"
      :class="{ faint: isFaint }"
      aria-hidden="true"
      viewBox="0 0 48 48"
    >
      <path d="M 24 0 Q 31 17 48 24 Q 31 31 24 48 Q 17 31 0 24 Q 17 17 24 0 Z" />
    </svg>
    <span class="value"><slot /></span>
    <svg v-if="isAction" class="go" aria-hidden="true" viewBox="0 0 25 25">
      <circle cx="12.5" cy="12.5" r="12.5" />
      <path class="arrow" d="M 8.5 7 L 17 12.5 L 8.5 18 L 10.5 12.5 Z" />
    </svg>
    <span v-else class="caret" />
  </GameButton>
</template>

<style scoped>
.choice {
  position: absolute;
  top: 0;
  right: 0;
  width: calc(var(--unit) * 342);
  height: 100%;
  padding: 0;
  border: none;
  background: rgb(216 203 183 / 0.86);
  color: inherit;
  cursor: inherit;
  font: inherit;
  letter-spacing: inherit;
}

/* The star the value's panel begins at, and a fainter one before it. Provisional: the second's strength is estimated,
   and waits on the settings menu clip in the roadmap's References sought list */
.star {
  position: absolute;
  top: calc(var(--unit) * 4);
  left: calc(var(--unit) * -24);
  width: calc(var(--unit) * 48);
  height: calc(var(--unit) * 48);
  fill: #cebb99;
}

.faint {
  left: calc(var(--unit) * -76);
  opacity: 0.3;
}

.value {
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  line-height: 1;
  text-align: center;
  transform: translateY(-50%);
}

.caret {
  position: absolute;
  top: calc(var(--unit) * 23);
  right: calc(var(--unit) * 17.5);
  width: 0;
  height: 0;
  border-top: calc(var(--unit) * 10.5) solid #4b5464;
  border-right: calc(var(--unit) * 8.5) solid transparent;
  border-left: calc(var(--unit) * 8.5) solid transparent;
}

/* An action's mark in place of the caret, a slate disc with a pale gold arrow */
.go {
  position: absolute;
  top: calc(var(--unit) * 15.5);
  right: calc(var(--unit) * 13);
  width: calc(var(--unit) * 25);
  height: calc(var(--unit) * 25);
  fill: #4d5464;
}

.go .arrow {
  fill: #cebf8e;
}
</style>
