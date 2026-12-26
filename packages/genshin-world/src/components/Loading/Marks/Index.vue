<script setup lang="ts">
import type { GameText } from "genshin-text";

import { Elements } from "#src/models/shared/Element";
import { ElementMarkPathMap } from "#src/services/loading/ElementMarkPathMap";
import { GameTextKey } from "genshin-text";
import { computed } from "vue";

interface Props {
  gameText: GameText;
  // What the marks loading has reached are drawn in, and the ones it has not
  litColor: string;
  paleColor: string;
  // How far loading has gone, from 0 to 1
  progress: number;
}

const { progress } = defineProps<Props>();
// The lit row is the pale one again, clipped to what has loaded: a wipe from the left that jumps as loading does, with
// No easing
const litInset = computed(() => `inset(0 ${(1 - Math.min(Math.max(progress, 0), 1)) * 100}% 0 0)`);
</script>

<template>
  <!-- The seven elements' marks in a row, darkened as loading reaches them, a mark one `em` across. The row is what a
    screen reader hears the progress from, so a screen's own words beside it are still read -->
  <div
    class="rows"
    role="progressbar"
    :aria-label="gameText[GameTextKey.Loading]"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="Math.round(progress * 100)"
  >
    <div
      v-for="isLit of [false, true]"
      :key="String(isLit)"
      class="row"
      :class="{ lit: isLit }"
      :style="isLit ? { clipPath: litInset } : undefined"
    >
      <svg v-for="element of Elements" :key="element" class="mark" viewBox="0 0 1600 1600" aria-hidden="true">
        <path :d="ElementMarkPathMap[element]" />
      </svg>
    </div>
  </div>
</template>

<style scoped>
/* Both rows are as wide as their marks, so the lit row's clip is a share of the row rather than of the screen */
.rows {
  display: grid;
  width: max-content;
}

.row {
  display: flex;
  grid-area: 1 / 1;
  gap: 0.0677em;
}

.mark {
  width: 1em;
  height: 1em;
  fill: v-bind(paleColor);
}

.lit .mark {
  fill: v-bind(litColor);
}
</style>
