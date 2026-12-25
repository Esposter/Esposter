<script setup lang="ts">
import type { Catalogue } from "#src/models/world/Catalogue";
import type { GroundPoint } from "genshin-engine";
import type { GameText } from "genshin-text";

import MapOverlayPanel from "#src/components/Map/Overlay/Panel/Index.vue";
import MapRow from "#src/components/Map/Row/Index.vue";
import { computeRegionCentre } from "#src/services/map/computeRegionCentre";
import { GameTextKey } from "genshin-text";
import { computed } from "vue";

interface Props {
  // The regions the map can be moved to
  catalogue: Catalogue;
  gameText: GameText;
}

const { catalogue } = defineProps<Props>();
const emit = defineEmits<{ choose: [centre: GroundPoint]; close: [] }>();
// A region with nothing drawn has nowhere to move the map to, so it is not offered
const regions = computed(() =>
  catalogue.regions.flatMap((region) => {
    const centre = computeRegionCentre(region);
    return centre ? [{ centre, id: region.id, name: region.name }] : [];
  }),
);
</script>

<template>
  <MapOverlayPanel :game-text :title="gameText[GameTextKey.Map]" @close="emit('close')">
    <MapRow v-for="{ centre, id, name } of regions" :key="id" :name @select="emit('choose', centre)" />
  </MapOverlayPanel>
</template>
