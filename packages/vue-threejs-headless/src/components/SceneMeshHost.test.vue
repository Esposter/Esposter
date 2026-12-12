<script setup lang="ts">
import type { BufferGeometry, Material, WebGPURenderer } from "three/webgpu";

import SceneCanvas from "#src/components/SceneCanvas.vue";
import SceneMesh from "#src/components/SceneMesh.vue";
import ScenePerspectiveCamera from "#src/components/ScenePerspectiveCamera.vue";
import { SceneRenderMode } from "#src/models/SceneRenderMode";

interface Props {
  createRenderer: (canvas: HTMLCanvasElement) => WebGPURenderer;
  geometry?: BufferGeometry | undefined;
  isCastingShadow?: boolean;
  isReceivingShadow?: boolean;
  material?: Material | undefined;
  show?: boolean | undefined;
  userData?: Record<string, unknown> | undefined;
}

defineProps<Props>();
const renderMode = SceneRenderMode.Manual;
</script>

<template>
  <SceneCanvas :create-renderer :render-mode>
    <ScenePerspectiveCamera />
    <SceneMesh v-if="show" :geometry :is-casting-shadow :is-receiving-shadow :material :user-data />
  </SceneCanvas>
</template>
