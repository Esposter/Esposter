<script setup lang="ts">
import type { WebGPURenderer } from "three/webgpu";

import SceneAmbientLight from "#src/components/SceneAmbientLight.vue";
import SceneCanvas from "#src/components/SceneCanvas.vue";
import ScenePerspectiveCamera from "#src/components/ScenePerspectiveCamera.vue";
import { SceneRenderMode } from "#src/models/SceneRenderMode";

interface Props {
  createRenderer: (canvas: HTMLCanvasElement) => WebGPURenderer;
  intensity: number;
}

defineProps<Props>();
const renderMode = SceneRenderMode.Manual;
</script>

<template>
  <SceneCanvas :create-renderer="createRenderer" :render-mode="renderMode">
    <ScenePerspectiveCamera />
    <SceneAmbientLight :intensity="intensity" />
  </SceneCanvas>
</template>
