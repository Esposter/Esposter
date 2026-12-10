<script setup lang="ts">
import type { Object3D, WebGPURenderer } from "three/webgpu";

import SceneCanvas from "#src/components/SceneCanvas.vue";
import SceneObject from "#src/components/SceneObject.vue";
import ScenePerspectiveCamera from "#src/components/ScenePerspectiveCamera.vue";
import SceneRoot from "#src/components/SceneRoot.vue";
import { SceneRenderMode } from "#src/models/SceneRenderMode";

interface Props {
  createRenderer: (canvas: HTMLCanvasElement) => WebGPURenderer;
  mesh: Object3D;
  root: Object3D;
}

defineProps<Props>();
const renderMode = SceneRenderMode.Manual;
</script>

<template>
  <SceneCanvas :create-renderer :render-mode>
    <ScenePerspectiveCamera />
    <SceneRoot :object="root">
      <SceneObject :object="mesh" />
    </SceneRoot>
  </SceneCanvas>
</template>
