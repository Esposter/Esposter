<script setup lang="ts">
import type { WebGPURenderer } from "three/webgpu";

import SceneCanvas from "#src/components/SceneCanvas.vue";
import ScenePerspectiveCamera from "#src/components/ScenePerspectiveCamera.vue";
import { SceneRenderMode } from "#src/models/SceneRenderMode";

interface Props {
  createRenderer: (canvas: HTMLCanvasElement) => WebGPURenderer;
  far: number;
  fov: number;
  lookAt: readonly [number, number, number];
  position: readonly [number, number, number];
  rotation: readonly [number, number, number];
}

defineProps<Props>();
const renderMode = SceneRenderMode.Manual;
</script>

<template>
  <SceneCanvas :create-renderer="createRenderer" :render-mode="renderMode">
    <ScenePerspectiveCamera :far="far" :fov="fov" :look-at="lookAt" :position="position" :rotation="rotation" />
  </SceneCanvas>
</template>
