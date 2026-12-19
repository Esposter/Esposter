<script setup lang="ts">
import type { SceneRenderMode } from "#src/models/SceneRenderMode";
import type { WebGPURenderer } from "three/webgpu";

import SceneCanvas from "#src/components/SceneCanvas.vue";
import ScenePerspectiveCamera from "#src/components/ScenePerspectiveCamera.vue";

interface Props {
  createRenderer: (canvas: HTMLCanvasElement) => WebGPURenderer;
  record: () => void;
  renderMode: SceneRenderMode;
}

defineProps<Props>();
</script>

<template>
  <!-- The listener prop passes the handler directly. Vize's static listener emits a getter that Vue calls as a handler. -->
  <SceneCanvas :create-renderer :render-mode :="{ onReady: record }">
    <ScenePerspectiveCamera />
  </SceneCanvas>
</template>
