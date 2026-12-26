<script setup lang="ts">
import type { GroundPoint } from "genshin-engine";

import { MAP_MARK_RADIUS_PIXELS } from "#src/services/map/constants";
import { INTERACTION_HOVER_DURATION, INTERACTION_REST_DURATION } from "genshin-interface/constants";

interface Props {
  // The id the drawing defines the mark's shape under (`Map/Drawing/Defs`)
  defId: string;
  // How far the mark reaches from its point, in metres, so a mark is drawn one size at any view's scale
  markRadius: number;
  // Where the mark stands, in the catalogue's metres
  position: GroundPoint;
}

defineProps<Props>();
const emit = defineEmits<{ select: [] }>();
</script>

<template>
  <!-- The drawing is turned a quarter turn into the view's frame (`computeMapFrameTransform`), so a mark is turned back
    to stand upright at its place -->
  <use
    class="mark"
    :href="`#${defId}`"
    :transform="`translate(${position.x} ${position.z}) rotate(90) scale(${markRadius / MAP_MARK_RADIUS_PIXELS})`"
    @click.stop="emit('select')"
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
