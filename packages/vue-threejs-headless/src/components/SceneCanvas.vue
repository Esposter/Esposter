<script setup lang="ts">
import type { SceneCanvasOptions } from "#src/models/SceneCanvasOptions";
import type { SceneRenderMode } from "#src/models/SceneRenderMode";
import type { ToneMapping, WebGPURenderer } from "three/webgpu";

import { useSceneCanvas } from "#src/composables/useSceneCanvas";
import { useTemplateRef } from "vue";

interface Props {
  clearAlpha?: SceneCanvasOptions["clearAlpha"];
  createRenderer?: (canvas: HTMLCanvasElement) => WebGPURenderer;
  pixelRatio?: readonly [min: number, max: number];
  hasShadows?: true | undefined;
  renderMode?: SceneRenderMode;
  toneMapping?: ToneMapping;
}

defineSlots<{ default: () => unknown }>();
const { clearAlpha, createRenderer, hasShadows, pixelRatio, renderMode, toneMapping } = defineProps<Props>();
const emit = defineEmits<{ ready: [] }>();
const canvas = useTemplateRef<HTMLCanvasElement>("canvas");
// The renderer and the canvas's clear alpha, shadows and tone mapping are read at mount. The render mode and the pixel
// Ratio are read on each change, so a changed range or mode reaches the next frame
const context = useSceneCanvas(canvas, {
  clearAlpha,
  createRenderer,
  hasShadows,
  onReady: () => {
    emit("ready");
  },
  pixelRatio: () => pixelRatio,
  renderMode: () => renderMode,
  toneMapping,
});

defineExpose({ context });
</script>

<template>
  <div class="scene-canvas">
    <!-- The canvas fills its parent and takes no space in it, so the parent's box is the one the renderer sizes to -->
    <canvas ref="canvas" />
    <template v-if="context.isReady.value">
      <slot />
    </template>
  </div>
</template>

<style scoped>
.scene-canvas {
  position: relative;
}

.scene-canvas > canvas {
  height: 100%;
  inset: 0;
  position: absolute;
  width: 100%;
}
</style>
