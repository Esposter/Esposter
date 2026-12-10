<script setup lang="ts">
import type { WebGPURenderer } from "three/webgpu";

import SceneBoxGeometry from "#src/components/SceneBoxGeometry.vue";
import SceneCanvas from "#src/components/SceneCanvas.vue";
import SceneMesh from "#src/components/SceneMesh.vue";
import ScenePerspectiveCamera from "#src/components/ScenePerspectiveCamera.vue";
import { SceneRenderMode } from "#src/models/SceneRenderMode";

interface Props {
  createRenderer: (canvas: HTMLCanvasElement) => WebGPURenderer;
  show?: boolean | undefined;
  width: number;
}

defineProps<Props>();
const renderMode = SceneRenderMode.Manual;
</script>

<template>
  <SceneCanvas :create-renderer="createRenderer" :render-mode="renderMode">
    <ScenePerspectiveCamera />
    <SceneMesh>
      <SceneBoxGeometry v-if="show" :width="width" />
    </SceneMesh>
  </SceneCanvas>
</template>
