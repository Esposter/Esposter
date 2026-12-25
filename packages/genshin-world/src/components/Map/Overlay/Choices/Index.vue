<script setup lang="ts">
import type { Catalogue } from "#src/models/world/Catalogue";
import type { JumpLandmark } from "#src/services/world/JumpLandmark";
import type { GameText } from "genshin-text";

import MapOverlayPanel from "#src/components/Map/Overlay/Panel/Index.vue";
import MapRow from "#src/components/Map/Row/Index.vue";
import { computeJumpLandmarkTextKey } from "#src/services/map/computeJumpLandmarkTextKey";
import { findLandmarkArea } from "#src/services/map/findLandmarkArea";
import { GameTextKey } from "genshin-text";

interface Props {
  // The regions and their areas, which each landmark's area is named from
  catalogue: Catalogue;
  gameText: GameText;
  // The landmarks whose marks overlap where the map was pressed, nearest first
  landmarks: JumpLandmark[];
}

defineProps<Props>();
const emit = defineEmits<{ choose: [landmark: JumpLandmark]; close: [] }>();
</script>

<template>
  <MapOverlayPanel :game-text :title="gameText[GameTextKey.Map]" @close="emit('close')">
    <MapRow
      v-for="landmark of landmarks"
      :key="landmark.id"
      :detail="gameText[computeJumpLandmarkTextKey(landmark)]"
      :name="findLandmarkArea(catalogue, landmark)?.name ?? ''"
      @select="emit('choose', landmark)"
    />
  </MapOverlayPanel>
</template>
