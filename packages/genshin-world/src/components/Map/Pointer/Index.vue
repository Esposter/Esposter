<script setup lang="ts">
import type { HeldMapPlace } from "#src/models/map/HeldMapPlace";

import { computeMapTurn } from "#src/services/map/computeMapTurn";
import { MAP_MARK_RADIUS_PIXELS } from "#src/services/map/constants";

interface Props {
  // Where the view's edge holds the arrow while the player is out of view
  heldPlace?: HeldMapPlace | undefined;
  // How far a mark reaches from its point, in the view's metres, which the arrow is drawn at the scale of
  size: number;
  // The player's place in the view, from their projected catalogue point, in the view's metres
  x: number;
  y: number;
  // The yaw the view faces, in radians, as the camera turns it
  yaw: number;
}

defineProps<Props>();
const emit = defineEmits<{ select: [] }>();
</script>

<template>
  <!-- The player on the map: an arrow turned the way the view faces. Out of the view, it is held at the edge on a dark
    disc, turned toward them, and pressing it brings the view back to them -->
  <g
    v-if="heldPlace"
    class="held"
    :transform="`translate(${heldPlace.x} ${heldPlace.y}) scale(${size / MAP_MARK_RADIUS_PIXELS})`"
    @click="emit('select')"
  >
    <circle class="disc" r="35" />
    <circle class="ring" r="30.5" />
    <g :transform="`rotate(${heldPlace.turn})`">
      <path class="arrow" d="M0 -18L17.2 13.6L7.2 11.5L4 18H-4L-7.2 11.5L-17.2 13.6Z" />
      <path class="facet" d="M0 -6L7 8L0 5L-7 8Z" />
    </g>
  </g>
  <g
    v-else
    class="pointer"
    :transform="`translate(${x} ${y}) rotate(${computeMapTurn(yaw)}) scale(${size / MAP_MARK_RADIUS_PIXELS})`"
  >
    <path class="arrow" d="M0 -18L17.2 13.6L7.2 11.5L4 18H-4L-7.2 11.5L-17.2 13.6Z" />
    <path class="facet" d="M0 -6L7 8L0 5L-7 8Z" />
  </g>
</template>

<style scoped>
/* Provisional: the arrow and its disc, written from their measures at the bottom right of the English PC client's map
   over Jueyun Karst at 1080 high, whose player stands out of its view. No captured map shows it in view, where it is
   drawn with no disc */
.pointer {
  pointer-events: none;
}

.disc {
  fill: rgb(24 24 18 / 0.88);
}

.ring {
  fill: none;
  stroke: rgb(150 138 78 / 0.7);
  stroke-width: 1.5;
}

.arrow {
  fill: #00e2f4;
}

.facet {
  fill: #1fb9f2;
}
</style>
