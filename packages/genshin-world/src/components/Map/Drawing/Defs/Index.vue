<script setup lang="ts">
import type { JumpLandmark } from "#src/services/world/JumpLandmark";

import { JumpLandmarkKindMarkLayersMap } from "#src/services/map/JumpLandmarkKindMarkLayersMap";

interface Props {
  // The drawing's own id, which each mark's name begins with, since the minimap and the open map each hold a drawing
  drawingId: string;
}

defineProps<Props>();
const kindMarkLayers = Object.entries(JumpLandmarkKindMarkLayersMap) as [
  JumpLandmark["kind"],
  { d: string; fill: string }[],
][];
</script>

<template>
  <!-- Each kind's mark, drawn once unlocked and once locked, so every landmark on the map is one element naming its own -->
  <defs>
    <g v-for="[kind, layers] of kindMarkLayers" :id="`${drawingId}-${kind}`" :key="kind">
      <path v-for="{ d, fill } of layers" :key="d" class="layer" :d :style="{ '--fill': fill }" />
    </g>
    <g v-for="[kind, layers] of kindMarkLayers" :id="`${drawingId}-${kind}-locked`" :key="`${kind}-locked`">
      <path v-for="{ d, fill } of layers" :key="d" class="layer layer-locked" :d :style="{ '--fill': fill }" />
    </g>
  </defs>
</template>

<style scoped>
.layer {
  fill: var(--fill);
}

/* The dark rim the reference draws round each mark, a little past its silhouette */
.layer:first-child {
  stroke: rgb(58 74 74 / 0.75);
  stroke-width: 4;
  paint-order: stroke;
}

/* Provisional: a locked landmark's mark in greys, dimmer than an unlocked one's, as no captured map shows one */
.layer-locked {
  fill: oklch(from var(--fill) calc(l * 0.62) 0 0);
}
</style>
