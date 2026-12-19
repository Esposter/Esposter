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
  <!-- Pass the listener directly. Vize's static listener emits a getter, which Vue calls as the handler. -->
  <SceneCanvas :create-renderer :render-mode :="{ onReady: record }">
    <ScenePerspectiveCamera />
  </SceneCanvas>
</template>
