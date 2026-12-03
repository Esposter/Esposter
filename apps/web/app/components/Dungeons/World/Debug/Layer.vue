<script setup lang="ts">
import type { DebugChannel } from "#src/models/debug/DebugChannel";

import { DEBUG_LAYER_ALPHA } from "#src/services/dungeons/debug/constants";
import { useDebugStore } from "#src/store/debug";
import { useWorldSceneStore } from "#src/store/dungeons/world/scene";

interface Props {
  channel: DebugChannel;
  layerName: string;
}

const { channel, layerName } = defineProps<Props>();
const debugStore = useDebugStore();
const { enabledChannels } = storeToRefs(debugStore);
const worldSceneStore = useWorldSceneStore();
const { layerMap } = storeToRefs(worldSceneStore);
// A tilemap's layers are built after this mounts and again for each tilemap, so the layer is read as it appears
watchImmediate(
  [() => layerMap.value?.get(layerName), () => enabledChannels.value.includes(channel)],
  ([layer, isEnabled]) => {
    layer?.setVisible(isEnabled).setAlpha(DEBUG_LAYER_ALPHA);
  },
);
</script>

<template></template>
