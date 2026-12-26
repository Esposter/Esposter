<script setup lang="ts">
import type { JumpLandmark } from "#src/services/world/JumpLandmark";

import { MapPinKinds } from "#src/models/map/MapPinKind";
import { JumpLandmarkKindMarkLayersMap } from "#src/services/map/JumpLandmarkKindMarkLayersMap";
import { MapPinKindPathMap } from "#src/services/map/MapPinKindPathMap";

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
  <!-- Each kind's mark, drawn once unlocked and once locked, and each pin's icon, so everything marked on the map is
    one element naming its own -->
  <defs>
    <template v-for="[kind, layers] of kindMarkLayers" :key="kind">
      <g :id="`${drawingId}-${kind}`">
        <path v-for="{ d, fill } of layers" :key="d" class="layer" :d :style="{ '--fill': fill }" />
      </g>
      <g :id="`${drawingId}-${kind}-locked`">
        <path v-for="{ d, fill } of layers" :key="d" class="layer layer-locked" :d :style="{ '--fill': fill }" />
      </g>
    </template>
    <path
      v-for="kind of MapPinKinds"
      :id="`${drawingId}-pin-${kind}`"
      :key="`pin-${kind}`"
      class="pin"
      :d="MapPinKindPathMap[kind]"
      fill-rule="evenodd"
    />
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

.pin {
  fill: white;
  stroke: rgb(58 74 74 / 0.75);
  stroke-width: 3;
  paint-order: stroke;
}
</style>
