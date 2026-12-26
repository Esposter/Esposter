<script setup lang="ts">
import type { MapPin } from "#src/models/map/MapPin";
import type { Catalogue } from "#src/models/world/Catalogue";
import type { GameText } from "genshin-text";

import MapRow from "#src/components/Map/Row/Index.vue";
import { findAreaAt } from "#src/services/map/findAreaAt";
import { GameTextKey } from "genshin-text";

interface Props {
  // The regions and their areas, which name the land each pin stands on
  catalogue: Catalogue;
  gameText: GameText;
  mapPins: readonly MapPin[];
}

defineProps<Props>();
const emit = defineEmits<{ add: []; select: [mapPin: MapPin] }>();
</script>

<template>
  <!-- Every pin the player placed, and the row that offers a new one where the view is centred, so a pin is placed,
    renamed and removed by the keyboard as it is by a press on the map -->
  <nav :aria-label="gameText[GameTextKey.MapPin]">
    <MapRow
      v-for="mapPin of mapPins"
      :key="`${mapPin.x},${mapPin.z}`"
      :detail="findAreaAt(catalogue, mapPin.x, mapPin.z)?.name"
      :name="mapPin.name || gameText[GameTextKey.MapPin]"
      @select="emit('select', mapPin)"
    />
    <MapRow :detail="gameText[GameTextKey.New]" :name="gameText[GameTextKey.MapPin]" @select="emit('add')" />
  </nav>
</template>
