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
  <SceneCanvas :create-renderer="createRenderer" :render-mode="renderMode" @ready="record()">
    <ScenePerspectiveCamera />
  </SceneCanvas>
</template>
