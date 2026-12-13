<script setup lang="ts">
import type { Material, WebGPURenderer } from "three/webgpu";

import SceneCanvas from "#src/components/SceneCanvas.vue";
import SceneMesh from "#src/components/SceneMesh.vue";
import ScenePerspectiveCamera from "#src/components/ScenePerspectiveCamera.vue";
import SceneStandardMaterial from "#src/components/SceneStandardMaterial.vue";
import { SceneRenderMode } from "#src/models/SceneRenderMode";

interface Props {
  createRenderer: (canvas: HTMLCanvasElement) => WebGPURenderer;
  handed?: Material | undefined;
  show?: boolean | undefined;
}

defineProps<Props>();
const renderMode = SceneRenderMode.Manual;
</script>

<template>
  <SceneCanvas :create-renderer :render-mode>
    <ScenePerspectiveCamera />
    <SceneMesh :material="handed">
      <SceneStandardMaterial v-if="show" color="#c9a25a" />
    </SceneMesh>
  </SceneCanvas>
</template>
