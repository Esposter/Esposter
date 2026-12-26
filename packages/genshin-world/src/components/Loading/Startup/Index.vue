<script setup lang="ts">
import type { GameText } from "genshin-text";

import LoadingMarks from "#src/components/Loading/Marks/Index.vue";
import { MARKS_FADE_DURATION, MARKS_FADE_MS, WHITE_HOLD_MS } from "#src/services/loading/constants";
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
// The game's startup screen: the seven marks in a row on white. The marks fade in as it starts; once loading completes
// They fade out, the white holds, and `finish` says the world may cut in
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
    <LoadingMarks
      class="marks"
      :class="{ complete: isComplete }"
      lit-color="#666"
      pale-color="#f4f4f4"
      :progress
      @animationend="isFadedIn = true"
    />
  </GameScreen>
</template>

<style scoped>
.startup-loading {
  background: #fff;
}

.marks {
  position: absolute;
  top: 50%;
  left: 50%;
  font-size: calc(var(--unit) * 72);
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
</style>
