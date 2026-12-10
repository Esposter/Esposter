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
  <SceneCanvas :create-renderer :render-mode>
    <ScenePerspectiveCamera :far :fov :look-at :position :rotation />
  </SceneCanvas>
</template>
