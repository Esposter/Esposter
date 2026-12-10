<script setup lang="ts">
import type { ScenePieceEntry } from "#src/composables/ScenePieceEntry.test";
import type { SceneContext } from "#src/models/SceneContext";
import type { SceneRenderMode } from "#src/models/SceneRenderMode";
import type { WebGPURenderer } from "three/webgpu";

import { useSceneCanvas } from "#src/composables/useSceneCanvas";
import { useTemplateRef } from "vue";

interface Props {
  createRenderer: (canvas: HTMLCanvasElement) => WebGPURenderer;
  // Runs in the host's own setup, after the canvas composable, for a test that calls a piece composable there
  hostRun?: (() => void) | undefined;
  onContext?: ((context: SceneContext) => void) | undefined;
  onError: (error: unknown) => void;
  onReady?: (() => void) | undefined;
  pieces?: ScenePieceEntry[] | undefined;
  renderMode: SceneRenderMode;
}

const { createRenderer, hostRun, onContext, onError, onReady, pieces = [], renderMode } = defineProps<Props>();
const canvas = useTemplateRef<HTMLCanvasElement>("canvas");
const context = useSceneCanvas(canvas, {
  createRenderer,
  onError,
  onReady: () => {
    onReady?.();
  },
  renderMode: () => renderMode,
});
onContext?.(context);
hostRun?.();
</script>

<template>
  <div>
    <canvas ref="canvas" />
    <template v-if="context.isReady.value">
      <component :is="piece.component" v-for="piece in pieces" :key="piece.key" v-bind="piece.props" />
    </template>
  </div>
</template>
