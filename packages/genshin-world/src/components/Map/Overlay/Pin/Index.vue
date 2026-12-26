<script setup lang="ts">
import type { MapPin } from "#src/models/map/MapPin";
import type { GameText } from "genshin-text";

import MapOverlayPanel from "#src/components/Map/Overlay/Panel/Index.vue";
import { MapPinKinds } from "#src/models/map/MapPinKind";
import { MapPinKindPathMap } from "#src/services/map/MapPinKindPathMap";
import { MAX_MAP_PIN_COUNT, MAX_MAP_PIN_NAME_LENGTH } from "#src/services/save/constants";
import { GameButton, GameButtonKind } from "genshin-interface";
import { GAME_GOLD, INTERACTION_HOVER_DURATION, INTERACTION_REST_DURATION } from "genshin-interface/constants";
import { fillGameTextValues, GameTextKey } from "genshin-text";
import { ref } from "vue";

interface Props {
  gameText: GameText;
  // Whether the pin already stands on the map, which can then be removed
  isPlaced: boolean;
  // The pin chosen, or a new one at the place pressed. The host keys the panel by its place, so another pin is another
  // Panel
  mapPin: MapPin;
  // How many pins stand on the map
  placedCount: number;
}

const { mapPin } = defineProps<Props>();
const emit = defineEmits<{ close: []; place: [mapPin: MapPin]; remove: [] }>();
const kind = ref(mapPin.kind);
const name = ref(mapPin.name);
</script>

<template>
  <MapOverlayPanel :game-text :title="gameText[GameTextKey.MapPin]" @close="emit('close')">
    <input
      v-model.trim="name"
      class="name"
      type="text"
      :aria-label="gameText[GameTextKey.MapPin]"
      :maxlength="MAX_MAP_PIN_NAME_LENGTH"
      :placeholder="gameText[GameTextKey.MapPin]"
    >
    <div class="kinds" role="radiogroup" :aria-label="gameText[GameTextKey.MapPin]">
      <label v-for="(pinKind, index) of MapPinKinds" :key="pinKind" class="kind">
        <input v-model="kind" class="choice" type="radio" :aria-label="`${index + 1}`" :value="pinKind">
        <svg viewBox="-24 -24 48 48" aria-hidden="true">
          <path :d="MapPinKindPathMap[pinKind]" fill-rule="evenodd" />
        </svg>
      </label>
    </div>
    <p class="count">{{ fillGameTextValues(gameText[GameTextKey.MapPinCount], placedCount, MAX_MAP_PIN_COUNT) }}</p>
    <div class="actions">
      <GameButton v-if="isPlaced" class="action" :kind="GameButtonKind.Pill" tip="" @click="emit('remove')">
        {{ gameText[GameTextKey.MapPinDelete] }}
      </GameButton>
      <GameButton
        class="action"
        :disabled="!isPlaced && placedCount >= MAX_MAP_PIN_COUNT"
        :kind="GameButtonKind.Pill"
        tip=""
        @click="emit('place', { ...mapPin, kind, name })"
      >
        {{ gameText[GameTextKey.Confirm] }}
      </GameButton>
    </div>
  </MapOverlayPanel>
</template>

<style scoped>
/* Provisional: the panel's fields, since no captured map shows a pin being placed. They wear the place strip's tan */
.name {
  padding: calc(var(--unit) * 10) calc(var(--unit) * 16);
  border: none;
  border-radius: calc(var(--unit) * 4);
  background: #e0d4b6;
  color: inherit;
  font: inherit;
  font-size: calc(var(--unit) * 22);
}

.kinds {
  display: flex;
  flex-wrap: wrap;
  gap: calc(var(--unit) * 8);
}

.kind {
  position: relative;
  width: calc(var(--unit) * 56);
  height: calc(var(--unit) * 56);
  border-radius: calc(var(--unit) * 4);
  background: #3d4153;
  opacity: 0.6;
  transition: opacity v-bind(INTERACTION_REST_DURATION);
}

.kind:has(:checked, :focus-visible) {
  opacity: 1;
}

.kind:has(:checked) {
  outline: calc(var(--unit) * 3) solid v-bind(GAME_GOLD);
}

@media (hover: hover) {
  .kind:hover {
    opacity: 1;
    transition-duration: v-bind(INTERACTION_HOVER_DURATION);
  }
}

.kind path {
  fill: white;
}

.choice {
  position: absolute;
  margin: 0;
  inset: 0;
  opacity: 0;
}

.count {
  margin: 0;
  font-size: calc(var(--unit) * 20);
}

.actions {
  display: flex;
  flex-direction: column;
  gap: calc(var(--unit) * 12);
  margin-top: auto;
}

.action {
  padding: calc(var(--unit) * 12);
  font-size: calc(var(--unit) * 26);
}
</style>
