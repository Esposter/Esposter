<script setup lang="ts">
import type { JumpLandmark } from "#src/services/world/JumpLandmark";

import { MAP_MARK_RADIUS_PIXELS } from "#src/services/map/constants";
import { INTERACTION_HOVER_DURATION, INTERACTION_REST_DURATION } from "genshin-interface/constants";

interface Props {
  // The drawing's own id, which names the mark of each kind it defines
  drawingId: string;
  // Whether the player has yet to unlock the landmark, whose mark is then drawn in greys
  isLocked: boolean;
  // The landmark the mark stands on, drawn at its place in the catalogue's metres
  landmark: JumpLandmark;
  // How far the mark reaches from its point, in metres, so a mark is drawn one size at any view's scale
  markRadius: number;
}

defineProps<Props>();
const emit = defineEmits<{ select: [] }>();
</script>

<template>
  <!-- The drawing is turned a quarter turn into the view's frame (`computeMapFrameTransform`), so a mark is turned back
    to stand upright at its place -->
  <use
    class="mark"
    :href="`#${drawingId}-${landmark.kind}${isLocked ? '-locked' : ''}`"
    :transform="
      `translate(${landmark.position.x} ${landmark.position.z}) rotate(90) scale(${markRadius / MAP_MARK_RADIUS_PIXELS})`
    "
    @click="emit('select')"
  />
</template>

<style scoped>
/* Hovered, a mark brightens, and pressed it dims: the map hover clip in the roadmap's References sought list has yet to
   show a mark lit. A mark is a drawing in the map's own SVG, so it takes no keyboard focus; the map's jump list is its
   keyboard route */
.mark {
  cursor: inherit;
  transition: opacity v-bind(INTERACTION_REST_DURATION);
}

@media (hover: hover) {
  .mark:hover {
    opacity: 0.85;
    transition-duration: v-bind(INTERACTION_HOVER_DURATION);
  }
}

.mark:is(:active, [data-pressed], [data-interaction-state="Pressed"] *) {
  opacity: 0.7;
  transition-duration: 0s;
}
</style>
