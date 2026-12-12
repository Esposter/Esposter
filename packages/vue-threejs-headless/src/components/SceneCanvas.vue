<script setup lang="ts">
import type { SceneCanvasOptions } from "#src/models/SceneCanvasOptions";
import type { SceneRenderMode } from "#src/models/SceneRenderMode";
import type { ToneMapping, WebGPURenderer } from "three/webgpu";

import { useSceneCanvas } from "#src/composables/useSceneCanvas";
import { useTemplateRef } from "vue";

interface Props {
  clearAlpha?: SceneCanvasOptions["clearAlpha"];
  createRenderer?: (canvas: HTMLCanvasElement) => WebGPURenderer;
  hasShadows?: true | undefined;
  pixelRatio?: readonly [min: number, max: number];
  renderMode?: SceneRenderMode;
  toneMapping?: ToneMapping;
}

defineSlots<{ default: () => unknown }>();
const { clearAlpha, createRenderer, hasShadows, pixelRatio, renderMode, toneMapping } = defineProps<Props>();
const emit = defineEmits<{ error: [error: unknown]; ready: [] }>();
const canvas = useTemplateRef<HTMLCanvasElement>("canvas");
// The renderer and the canvas's clear alpha, shadows and tone mapping are read at mount. The render mode and the pixel
// Ratio are read on each change, so a changed range or mode reaches the next frame
const context = useSceneCanvas(canvas, {
  clearAlpha,
  createRenderer,
  hasShadows,
  // A failure is logged, as the canvas logs it by default, and emitted, so a host that waits on the canvas can move on
  onError: (error) => {
    console.error(error);
    emit("error", error);
  },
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
  <!-- oxlint-disable-next-line vue/no-static-inline-styles -- runtime: no stylesheet ships, so this is inline -->
  <div class="scene-canvas" :style="{ height: '100%', position: 'relative', width: '100%' }">
    <!-- The canvas fills its parent and takes no space in it, so the parent's box is the one the renderer sizes to -->
    <!-- oxlint-disable-next-line vue/no-static-inline-styles -- runtime: no stylesheet ships, so this is inline -->
    <canvas ref="canvas" :style="{ height: '100%', inset: '0', position: 'absolute', width: '100%' }" />
    <template v-if="context.isReady.value">
      <slot />
    </template>
  </div>
</template>
