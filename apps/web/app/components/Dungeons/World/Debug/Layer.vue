<script setup lang="ts">
import type { DebugChannel } from "#src/models/debug/DebugChannel";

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
    layer?.setVisible(isEnabled).setAlpha(0.7);
  },
);
</script>

<template></template>
