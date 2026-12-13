<script setup lang="ts">
import type { DevFrameStats, DevRegistry } from "genshin-world";

import { createFrameStatsSampler } from "genshin-world";

interface Props {
  registry: DevRegistry;
}
// The stats overlay, a frame at the top left: the median and longest frame times, and the draw calls and triangles the renderer
// Counted for the last frame. It reads the renderer on each frame the browser draws while it is mounted, and the
// Sampler answers stats only on the frames it samples, so an overlay that is switched off, and so unmounted, costs no
// Frame at all
const { registry } = defineProps<Props>();
const sampler = createFrameStatsSampler();
const frameStats = shallowRef<DevFrameStats>();
let previousFrameTime = performance.now();
useRafFn(() => {
  const frameTime = performance.now();
  const renderer = registry.getRenderer();
  if (renderer) {
    const stats = sampler.sample(frameTime - previousFrameTime, renderer.info);
    if (stats) frameStats.value = stats;
  }

  previousFrameTime = frameTime;
});
</script>

<template>
  <UiFrame left="[var(--dock-inset-inline-start)]" top-0 fixed title="Stats">
    <p v-if="frameStats" ui-body>
      Median {{ frameStats.frameMilliseconds.toFixed(1) }} ms, max {{ frameStats.maxFrameMilliseconds.toFixed(1) }} ms,
      {{ frameStats.drawCalls }} draw calls, {{ frameStats.triangles }} triangles
    </p>
    <p v-else ui-body>Waiting for the first frames</p>
  </UiFrame>
</template>
