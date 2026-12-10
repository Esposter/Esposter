<script setup lang="ts">
import type { WebGPURenderer } from "three/webgpu";

import SceneCanvas from "#src/components/SceneCanvas.vue";
import SceneDirectionalLight from "#src/components/SceneDirectionalLight.vue";
import ScenePerspectiveCamera from "#src/components/ScenePerspectiveCamera.vue";
import { SceneRenderMode } from "#src/models/SceneRenderMode";

interface Props {
  createRenderer: (canvas: HTMLCanvasElement) => WebGPURenderer;
  intensity: number;
  position: readonly [number, number, number];
  show?: boolean | undefined;
}

defineProps<Props>();
const renderMode = SceneRenderMode.Manual;
</script>

<template>
  <SceneCanvas :create-renderer="createRenderer" :render-mode="renderMode">
    <ScenePerspectiveCamera />
    <SceneDirectionalLight v-if="show" :intensity="intensity" :position="position" />
  </SceneCanvas>
</template>
