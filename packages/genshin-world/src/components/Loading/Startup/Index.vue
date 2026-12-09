<script setup lang="ts">
import type { GameText } from "genshin-text";

import { Elements } from "#src/models/shared/Element";
import { MARKS_FADE_DURATION, MARKS_FADE_MS, WHITE_HOLD_MS } from "#src/services/loading/constants";
import { ElementMarkPathMap } from "#src/services/loading/ElementMarkPathMap";
import { useTimeoutFn, whenever } from "@vueuse/core";
import { GameScreen } from "genshin-interface";
import { GameTextKey } from "genshin-text";
import { computed, ref } from "vue";

interface Props {
  gameText: GameText;
  // How far the world's own loading has gone, from 0 to 1. The packs' download is shown on the launch loading bar
  progress: number;
}

const { progress } = defineProps<Props>();
const emit = defineEmits<{ finish: [] }>();
// The game's startup screen, the elemental loading screen between scenes: the seven marks in a row on white, pale until
// Loading reaches them, then darkened by a wipe from the left that jumps as loading does, with no easing. The lit row
// Is the pale one again, clipped to what has loaded. The marks fade in as it starts; once loading completes they fade
// Out, the white holds, and `finish` says the world may cut in
const litInset = computed(() => `inset(0 ${(1 - Math.min(Math.max(progress, 0), 1)) * 100}% 0 0)`);
// Loading counts as complete only once the marks have faded in, so a page that finished loading while the splashes
// Played still shows its row, lit, before it goes, as the game's always does
const isFadedIn = ref(false);
const isComplete = computed(() => isFadedIn.value && progress >= 1);
const { start } = useTimeoutFn(() => emit("finish"), MARKS_FADE_MS + WHITE_HOLD_MS, { immediate: false });
whenever(
  isComplete,
  () => {
    start();
  },
  { immediate: true, once: true },
);
</script>

<template>
  <GameScreen
    class="startup-loading"
    role="progressbar"
    :aria-label="gameText[GameTextKey.Loading]"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="Math.round(progress * 100)"
  >
    <div
      v-for="isLit of [false, true]"
      :key="String(isLit)"
      class="marks"
      :class="{ complete: isComplete, lit: isLit }"
      :style="isLit ? { clipPath: litInset } : undefined"
      @animationend="isFadedIn = true"
    >
      <svg v-for="element of Elements" :key="element" class="mark" viewBox="0 0 1600 1600" aria-hidden="true">
        <path :d="ElementMarkPathMap[element]" />
      </svg>
    </div>
  </GameScreen>
</template>

<style scoped>
.startup-loading {
  background: #fff;
}

/* The row is as wide as its marks, so the lit row's clip is a share of the row rather than of the screen */
.marks {
  position: absolute;
  top: 50%;
  left: 50%;
  display: flex;
  gap: calc(var(--unit) * 4.875);
  translate: -50% -50%;
  /* The marks fade in as the screen starts, and out once loading completes */
  animation: marks-fade-in v-bind(MARKS_FADE_DURATION) linear;
}

.complete {
  opacity: 0;
  transition: opacity v-bind(MARKS_FADE_DURATION) linear;
}

@keyframes marks-fade-in {
  from {
    opacity: 0;
  }
}

.mark {
  width: calc(var(--unit) * 72);
  height: calc(var(--unit) * 72);
  fill: #f4f4f4;
}

.lit .mark {
  fill: #666;
}
</style>
