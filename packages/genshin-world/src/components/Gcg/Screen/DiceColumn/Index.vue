<script setup lang="ts">
import type { GcgDieFace } from "#src/models/gcg/GcgDieFace";
import type { Element as ElementModel } from "#src/models/shared/Element";
import type { GameText } from "genshin-text";

import GcgScreenDie from "#src/components/Gcg/Screen/Die/Index.vue";
import { GcgDieFaceGameTextKeyMap } from "#src/services/gcg/GcgDieFaceGameTextKeyMap";

// @TODO: https://github.com/ubugeeei-prod/vize/issues/14147 — a script naming `Element` makes vize's helper declare
// `globalThis.Element` as a type parameter (TS1005), so the import is aliased until a release no longer does
interface Props {
  // The side's dice this round, each showing one face: one of the seven elements, or Omni
  dice: (ElementModel | GcgDieFace)[];
  gameText: GameText;
  // The dice a Toss-Up being played has taken as its payment
  paidDiceIndices: number[];
  // The dice the player has picked to pay or reroll with
  selectedDieIndices: number[];
}

defineProps<Props>();
const emit = defineEmits<{ select: [dieIndex: number] }>();
</script>

<template>
  <!-- The dice down the board's right edge, the count of them above -->
  <div class="dice-column">
    <span class="dice-count">{{ dice.length }}</span>
    <GcgScreenDie
      v-for="(face, index) in dice"
      :key="index"
      :face
      :is-selected="selectedDieIndices.includes(index) || paidDiceIndices.includes(index)"
      :label="gameText[GcgDieFaceGameTextKeyMap[face]]"
      @select="emit('select', index)"
    />
  </div>
</template>

<style scoped>
.dice-column {
  position: absolute;
  top: calc(var(--unit) * 107);
  right: calc(var(--unit) * 26);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: calc(var(--unit) * 5);
}

.dice-count {
  display: grid;
  width: calc(var(--unit) * 56);
  height: calc(var(--unit) * 56);
  margin-bottom: calc(var(--unit) * 14);
  place-items: center;
  border: calc(var(--unit) * 4) solid #e8c060;
  border-radius: 50%;
  background: #917254;
  color: #fff;
  font-size: calc(var(--unit) * 30);
  font-weight: 700;
}
</style>
