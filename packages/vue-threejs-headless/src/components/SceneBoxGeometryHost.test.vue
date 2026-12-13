<script setup lang="ts">
import type { BufferGeometry, WebGPURenderer } from "three/webgpu";

import SceneBoxGeometry from "#src/components/SceneBoxGeometry.vue";
import SceneCanvas from "#src/components/SceneCanvas.vue";
import SceneMesh from "#src/components/SceneMesh.vue";
import ScenePerspectiveCamera from "#src/components/ScenePerspectiveCamera.vue";
import { SceneRenderMode } from "#src/models/SceneRenderMode";

interface Props {
  createRenderer: (canvas: HTMLCanvasElement) => WebGPURenderer;
  geometry?: BufferGeometry | undefined;
  show?: boolean | undefined;
  width: number;
}

defineProps<Props>();
const renderMode = SceneRenderMode.Manual;
</script>

<template>
  <SceneCanvas :create-renderer :render-mode>
    <ScenePerspectiveCamera />
    <SceneMesh :geometry>
      <SceneBoxGeometry v-if="show" :width />
    </SceneMesh>
  </SceneCanvas>
</template>
