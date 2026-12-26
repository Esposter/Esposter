<script setup lang="ts">
import type { LoadingScreen } from "#src/models/loading/LoadingScreen";
import type { GameText } from "genshin-text";

import HudGlyph from "#src/components/Hud/Glyph/Index.vue";
import LoadingMarks from "#src/components/Loading/Marks/Index.vue";
import { TELEPORT_DAY_COLORS, TELEPORT_NIGHT_COLORS } from "#src/services/loading/constants";
import { GameScreen } from "genshin-interface";
import { GameTextKey } from "genshin-text";
import { computed } from "vue";

interface Props {
  gameText: GameText;
  // Whether it is night in the world the jump leaves, which the screen is dark in
  isNight: boolean;
  // The emblem and the tip, or none where the land jumped to has no screen of its own or its tables have yet to arrive
  loadingScreen?: LoadingScreen | undefined;
  // How far the land jumped to has loaded, from 0 to 1
  progress: number;
}

const { isNight } = defineProps<Props>();
const colors = computed(() => (isNight ? TELEPORT_NIGHT_COLORS : TELEPORT_DAY_COLORS));
</script>

<template>
  <!-- The game's loading screen between two places: the emblem of the land jumped to, a tip growing upwards from the foot
    of the screen, and the seven marks lit along a line as the land loads -->
  <GameScreen
    class="teleport-loading"
    role="progressbar"
    :aria-label="gameText[GameTextKey.Loading]"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="Math.round(progress * 100)"
  >
    <template v-if="loadingScreen">
      <HudGlyph class="emblem" :glyph-layers="loadingScreen.emblemLayers" />
      <div class="tip">
        <h2 class="title">{{ loadingScreen.title }}</h2>
        <p class="description">{{ loadingScreen.description }}</p>
      </div>
    </template>
    <LoadingMarks class="marks" :lit-color="colors.litMark" :pale-color="colors.paleMark" :progress />
  </GameScreen>
</template>

<style scoped>
/* Read off the two clips the map's design cites: the PC client by night at 1920 by 1080, and the controller's layout by
   day, which draws the same screen a pixel to each unit of the canvas */
.teleport-loading {
  background: v-bind("colors.background");
  color: v-bind("colors.ink");
}

.emblem {
  position: absolute;
  top: calc(50% - var(--canvas-unit) * 54.5);
  left: 50%;
  width: calc(var(--canvas-unit) * 170);
  height: calc(var(--canvas-unit) * 170);
  fill: currentColor;
  translate: -50% -50%;
}

.tip {
  position: absolute;
  bottom: calc(var(--canvas-unit) * 104.6);
  left: 50%;
  width: calc(var(--canvas-unit) * 700);
  text-align: center;
  translate: -50%;
}

.title {
  margin: 0 0 calc(var(--canvas-unit) * 9);
  font-size: calc(var(--canvas-unit) * 24);
  font-weight: normal;
  letter-spacing: calc(var(--canvas-unit) * 1);
  line-height: calc(var(--canvas-unit) * 28);
}

.description {
  margin: 0;
  font-size: calc(var(--canvas-unit) * 20);
  letter-spacing: calc(var(--canvas-unit) * 0.47);
  line-height: calc(var(--canvas-unit) * 24);
  white-space: pre-line;
}

.marks {
  position: absolute;
  bottom: calc(var(--canvas-unit) * 60);
  left: 50%;
  font-size: calc(var(--canvas-unit) * 38);
  translate: -50% 50%;
}

/* The line the marks stand on, broken where they stand */
.teleport-loading::before {
  position: absolute;
  bottom: calc(var(--canvas-unit) * 60);
  width: 100%;
  height: calc(var(--canvas-unit) * 1.7);
  background: linear-gradient(to right, v-bind("colors.line") calc(50% - var(--canvas-unit) * 160), transparent 0 calc(50% + var(--canvas-unit) * 160), v-bind("colors.line") 0);
  content: "";
}
</style>
