<script setup lang="ts">
import type { InteractionState } from "#src/models/InteractionState";

import {
  GAME_BACKDROP_BLUR,
  GAME_BACKDROP_KEEP,
  GAME_BACKDROP_WASH,
  GAME_CANVAS_INSET,
  GAME_CANVAS_UNIT,
  GAME_CREAM,
  GAME_CURSOR,
  GAME_FONT_FAMILY,
  GAME_UNIT,
  GAME_WHITE,
  MOBILE_INTERFACE_SCALE,
} from "#src/services/constants";

interface Props {
  // The state every button on the screen is drawn in in place of the pointer's, which a fixture sets to shoot a hover,
  // Screens drawn inside it included
  interactionState?: InteractionState | undefined;
  // Whether the screen is the mobile client's, a quarter larger, in place of what the window's pointer says, which a
  // Fixture sets to shoot the touch layout on a desktop
  isTouch?: boolean | undefined;
  // Whether the world behind the screen is blurred and washed as the game blurs it behind a full-screen menu, the
  // Screen's own pieces never blurred. Off unless a screen opts in, so every other screen draws what is behind it as it
  // Is
  isWorldBlurred?: true | undefined;
}

defineSlots<{ default: () => unknown }>();
defineProps<Props>();
</script>

<template>
  <!-- The root every screen of the game's is drawn in: the window's own container, whose `--unit` is a pixel of the
       Game's 1920 by 1080 screen, or of the `--game-design-width` the screen sets on this root, `--canvas-unit` a unit
       of its interface's 1600 by 900 canvas, both times `--interface-scale`, the mobile client's on a touch screen,
       `--canvas-inset` how far the canvas stands in from
       Each side, `--white` the white its opening is drawn on and `--sparkle-clip-path` the four-pointed sparkle a star
       is clipped to, in the game's face and pointer. Each resolves where a
       Child uses it, against this container. A screen that opts in draws the world behind it blurred under its own
       Pieces, the blur taking what is painted behind this root and the wash added over it as light -->
  <div
    class="game-screen"
    :data-interaction-state="interactionState"
    :style="isTouch === undefined ? undefined : { '--interface-scale': isTouch ? MOBILE_INTERFACE_SCALE : 1 }"
  >
    <div v-if="isWorldBlurred" class="world-backdrop">
      <div class="world-blur" />
      <div class="world-wash" />
    </div>
    <slot />
  </div>
</template>

<style scoped>
.game-screen {
  --interface-scale: 1;
  --canvas-inset: v-bind(GAME_CANVAS_INSET);
  --canvas-unit: v-bind(GAME_CANVAS_UNIT);
  --unit: v-bind(GAME_UNIT);
  --white: v-bind(GAME_WHITE);
  /* The game's cream for the plain sheets, which cannot read the constant (`creamDiscPress.css`, `forgeDetail.css`,
     `wishOverlay.css`) */
  --cream: v-bind(GAME_CREAM);
  --sparkle-clip-path: polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%);
  --backdrop-blur: v-bind(GAME_BACKDROP_BLUR);
  --backdrop-keep: v-bind(GAME_BACKDROP_KEEP);
  --backdrop-wash: v-bind(GAME_BACKDROP_WASH);
  /* The cream pill's white ring, lit over a pill's edge on hover and focus: 1 unit outside it and 2 within. Both pill
     sheets read it (`creamPillButton.css`, `creamPillLit.css`), so the ring is written once */
  --cream-pill-ring: 0 0 0 calc(var(--unit) * 1) #fff, inset 0 0 0 calc(var(--unit) * 2) #fff;
  position: absolute;
  inset: 0;
  overflow: hidden;
  container-type: size;
  cursor: v-bind(GAME_CURSOR);
  font-family: v-bind(GAME_FONT_FAMILY);
  user-select: none;
}

@media (pointer: coarse) {
  .game-screen {
    --interface-scale: v-bind(MOBILE_INTERFACE_SCALE);
  }
}

.world-backdrop {
  position: absolute;
  inset: 0;
}

/* The world behind the root, blurred and darkened to the share of it the game's screen keeps */
.world-blur {
  position: absolute;
  inset: 0;
  backdrop-filter: blur(var(--backdrop-blur)) brightness(var(--backdrop-keep));
}

/* The wash added to the blurred world as light, so it brightens down the screen rather than covering it */
.world-wash {
  position: absolute;
  inset: 0;
  background: var(--backdrop-wash);
  mix-blend-mode: plus-lighter;
}
</style>
