<script setup lang="ts">
import type { Element as ElementModel } from "#src/models/Element";
import type { GcgAura } from "#src/models/gcg/GcgAura";

import { formatGcgNumberLabel } from "#src/services/gcg/formatGcgNumberLabel";
import { INTERACTION_HOVER_DURATION, INTERACTION_REST_DURATION } from "genshin-interface/constants";

// @TODO: https://github.com/ubugeeei-prod/vize/issues/14147 — a script naming `Element` makes vize's helper declare
// `globalThis.Element` as a type parameter (TS1005), so the import is aliased until a release no longer does
interface Props {
  // The aura the character holds: an element, or none
  aura: ElementModel | GcgAura;
  // The energy it holds toward its burst, and the most it can hold
  energy: number;
  // The game's label for the energy, or "" where it has no text id yet
  energyLabel: string;
  hp: number;
  // The game's label for the HP, or "" where it has no text id yet
  hpLabel: string;
  // Whether a click on it does something for the player at this moment
  isChoosable: boolean;
  maxEnergy: number;
  // The character's name in the reader's language
  name: string;
  // The shield points it holds
  shield: number;
  // The game's label for the shield, or "" where it has no text id yet
  shieldLabel: string;
}

const { energy, energyLabel, hp, hpLabel, name, shield, shieldLabel } = defineProps<Props>();
const emit = defineEmits<{ select: [] }>();
const accessibleName = computed(() =>
  [
    name,
    formatGcgNumberLabel(hpLabel, hp),
    formatGcgNumberLabel(energyLabel, energy),
    formatGcgNumberLabel(shieldLabel, shield),
  ].join(", "),
);
</script>

<template>
  <!-- A character card on the board: its HP in the corner, its energy as pips down its right edge, its aura and
    shield beside it. Its name is read with its HP, energy and shield. A defeated one is greyed; the board raises
    the active one by its class -->
  <button
    class="character"
    :aria-label="accessibleName"
    :class="{ choosable: isChoosable, defeated: hp <= 0 }"
    type="button"
    @click="emit('select')"
  >
    <span class="hp">{{ hp }}</span>
    <span class="energy">
      <span v-for="pip in maxEnergy" :key="pip" class="pip" :class="{ full: pip <= energy }" />
    </span>
    <span class="aura" :data-aura="aura" />
    <span v-if="shield > 0" class="shield">{{ shield }}</span>
  </button>
</template>

<style scoped>
/* The card's art is not drawn: its plate is the mean colour of the six cards' art in the frame at each height (the top
   quarter's, then down the card), and its frame is the cream border the game draws. The game shows no name on a card in
   this frame, so the name is the button's label, read with its numbers */
.character {
  --state-duration: v-bind(INTERACTION_REST_DURATION);
  position: absolute;
  width: calc(var(--unit) * 165);
  height: calc(var(--unit) * 284);
  padding: 0;
  border: calc(var(--unit) * 3) solid #e6dcc6;
  border-radius: calc(var(--unit) * 10);
  background: linear-gradient(#908389 12%, #887c8a 37%, #8b8190 62%, #9b9cb2 88%);
  box-shadow: 0 calc(var(--unit) * 2) calc(var(--unit) * 6) rgb(0 0 0 / 0.35);
  color: #f5ecd6;
  cursor: inherit;
  font: inherit;
  transition:
    box-shadow var(--state-duration),
    filter var(--state-duration),
    transform 160ms;
}

/* Only a character a click chooses lights gold when focused or held in the forced Hover state, and a press dims it
   At once. A pointer's hover is guarded by `(hover: hover)`, so a touch screen leaves nothing lit after a tap */
@media (hover: hover) {
  .character.choosable:hover {
    --state-duration: v-bind(INTERACTION_HOVER_DURATION);
    box-shadow: 0 0 0 calc(var(--unit) * 3) #f6e3a1;
  }
}

.character.choosable:is(:focus-visible, [data-interaction-state="Hover"] *) {
  --state-duration: v-bind(INTERACTION_HOVER_DURATION);
  box-shadow: 0 0 0 calc(var(--unit) * 3) #f6e3a1;
}

.character.choosable:is(:active, [data-pressed], [data-interaction-state="Pressed"] *) {
  --state-duration: 0s;
  filter: brightness(0.9);
}

.character.defeated {
  filter: grayscale(1) brightness(0.6);
}

.hp {
  position: absolute;
  top: calc(var(--unit) * 7);
  left: calc(var(--unit) * -17);
  display: grid;
  width: calc(var(--unit) * 50);
  height: calc(var(--unit) * 50);
  place-items: center;
  border: calc(var(--unit) * 3) solid #d9b061;
  border-radius: 50%;
  background: #b3ada3;
  color: #2a2a2a;
  font-size: calc(var(--unit) * 30);
  font-weight: 700;
}

.energy {
  position: absolute;
  top: calc(var(--unit) * 80);
  right: calc(var(--unit) * -10);
  display: flex;
  flex-direction: column;
  gap: calc(var(--unit) * 4);
}

.pip {
  width: calc(var(--unit) * 10);
  height: calc(var(--unit) * 10);
  background: #3a3a3a;
  transform: rotate(45deg);
}

.pip.full {
  background: #f2c94c;
}

.aura {
  position: absolute;
  top: calc(var(--unit) * 40);
  right: calc(var(--unit) * -18);
  width: calc(var(--unit) * 28);
  height: calc(var(--unit) * 28);
  border-radius: 50%;
}

.aura[data-aura="Fire"] {
  background: #e0532c;
}

.aura[data-aura="Water"] {
  background: #3b86d6;
}

.aura[data-aura="Wind"] {
  background: #47c9a8;
}

.aura[data-aura="Electric"] {
  background: #9a62d8;
}

.aura[data-aura="Grass"] {
  background: #8cc640;
}

.aura[data-aura="Ice"] {
  background: #8fd8f2;
}

.aura[data-aura="Rock"] {
  background: #d9a441;
}

.shield {
  position: absolute;
  top: calc(var(--unit) * 80);
  left: calc(var(--unit) * -12);
  padding: calc(var(--unit) * 2) calc(var(--unit) * 8);
  border-radius: calc(var(--unit) * 10);
  background: #d9c9a0;
  color: #2a2a2a;
  font-size: calc(var(--unit) * 18);
}
</style>
