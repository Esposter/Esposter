<script setup lang="ts">
import type { Catalogue } from "#src/models/world/Catalogue";
import type { WorldJumpPose } from "#src/models/world/WorldJumpPose";
import type { JumpLandmark } from "#src/services/world/JumpLandmark";
import type { GameText } from "genshin-text";

import MapOverlayPanel from "#src/components/Map/Overlay/Panel/Index.vue";
import { computeJumpLandmarkTextKey } from "#src/services/map/computeJumpLandmarkTextKey";
import { computeJumpPose } from "#src/services/map/computeJumpPose";
import { findLandmarkArea } from "#src/services/map/findLandmarkArea";
import { GameButton, GameButtonKind } from "genshin-interface";
import { GameTextKey } from "genshin-text";
import { computed } from "vue";

interface Props {
  // The regions and their areas, which the chosen landmark's area is named from
  catalogue: Catalogue;
  gameText: GameText;
  // Whether the player has yet to unlock the landmark, which is then named and offers no Teleport
  isLocked: boolean;
  // The landmark chosen on the map or in the list, which its Teleport button alone jumps to
  landmark: JumpLandmark;
}

const { catalogue, landmark } = defineProps<Props>();
const emit = defineEmits<{ close: []; jump: [pose: WorldJumpPose] }>();
const area = computed(() => findLandmarkArea(catalogue, landmark));
const place = computed(() => [area.value?.name, area.value?.subregion].filter(Boolean).join(" - "));
</script>

<template>
  <MapOverlayPanel :game-text :title="gameText[computeJumpLandmarkTextKey(landmark)]" @close="emit('close')">
    <p class="teleport-place">{{ place }}</p>
    <GameButton
      v-if="!isLocked"
      class="teleport"
      :kind="GameButtonKind.Pill"
      tip=""
      @click="emit('jump', computeJumpPose(landmark))"
    >
      {{ gameText[GameTextKey.Teleport] }}
    </GameButton>
  </MapOverlayPanel>
</template>

<style scoped>
/* Provisional: the place strip and the Teleport button at the panel's foot, as the panel's own measures are */
.teleport-place {
  margin: 0;
  padding: calc(var(--unit) * 10) calc(var(--unit) * 16);
  border-radius: calc(var(--unit) * 4);
  background: #e0d4b6;
  font-size: calc(var(--unit) * 22);
}

.teleport {
  margin-top: auto;
}
</style>
