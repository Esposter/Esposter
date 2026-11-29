<script setup lang="ts">
import type { Element as ElementModel } from "#src/models/Element";
import type { GcgDieFace } from "#src/models/gcg/GcgDieFace";

import { INTERACTION_HOVER_DURATION, INTERACTION_REST_DURATION } from "genshin-interface/constants";

// @TODO: https://github.com/ubugeeei-prod/vize/issues/14147 — a script naming `Element` makes vize's helper declare
// `globalThis.Element` as a type parameter (TS1005), so the import is aliased until a release no longer does
interface Props {
  // The face the die shows: one of the seven elements, or Omni
  face: ElementModel | GcgDieFace;
  isSelected: boolean;
}

defineProps<Props>();
const emit = defineEmits<{ select: [] }>();
</script>

<template>
  <!-- A die of a side's dice: a hexagon in its element's colour, lifted and brightened while it is chosen to be
    paid or rerolled -->
  <button class="die" :class="{ selected: isSelected }" :data-face="face" type="button" @click="emit('select')" />
</template>

<style scoped>
/* A die is the game's hexagon in its element's colour, 36 by 40 at 1080 high; the frame's dice sit 45 apart */
.die {
  --state-duration: v-bind(INTERACTION_REST_DURATION);
  width: calc(var(--unit) * 36);
  height: calc(var(--unit) * 40);
  padding: 0;
  border: none;
  background: var(--die-color);
  clip-path: polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%);
  cursor: inherit;
  transition:
    filter var(--state-duration),
    transform 120ms;
}

/* The hexagon's clip cuts off any ring, so a hovered die lights by its brightness, and a pressed one dims at once */
@media (hover: hover) {
  .die:hover {
    --state-duration: v-bind(INTERACTION_HOVER_DURATION);
    filter: brightness(1.2);
  }
}

.die:is(:focus-visible, [data-interaction-state="Hover"] *) {
  --state-duration: v-bind(INTERACTION_HOVER_DURATION);
  filter: brightness(1.2);
}

.die.selected {
  transform: translateX(calc(var(--unit) * -8));
  filter: brightness(1.35);
}

.die:is(:active, [data-pressed], [data-interaction-state="Pressed"] *) {
  --state-duration: 0s;
  filter: brightness(0.9);
}

.die[data-face="Pyro"],
.die[data-face="Fire"] {
  --die-color: #e0532c;
}

.die[data-face="Hydro"],
.die[data-face="Water"] {
  --die-color: #3b86d6;
}

.die[data-face="Anemo"],
.die[data-face="Wind"] {
  --die-color: #47c9a8;
}

.die[data-face="Electro"],
.die[data-face="Electric"] {
  --die-color: #9a62d8;
}

.die[data-face="Dendro"],
.die[data-face="Grass"] {
  --die-color: #8cc640;
}

.die[data-face="Cryo"],
.die[data-face="Ice"] {
  --die-color: #8fd8f2;
}

.die[data-face="Geo"],
.die[data-face="Rock"] {
  --die-color: #d9a441;
}

.die[data-face="Omni"] {
  --die-color: #f0e2b0;
}
</style>
