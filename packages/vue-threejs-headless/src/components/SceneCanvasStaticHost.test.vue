<script setup lang="ts">
import type { WebGPURenderer } from "three/webgpu";

import SceneCanvas from "#src/components/SceneCanvas.vue";
import SceneUpdateProbe from "#src/components/SceneUpdateProbe.test.vue";
import { SceneRenderMode } from "#src/models/SceneRenderMode";

interface Props {
  createRenderer: (canvas: HTMLCanvasElement) => WebGPURenderer;
  record: () => void;
}

defineProps<Props>();
const renderMode = SceneRenderMode.Always;
</script>

<template>
  <SceneCanvas :create-renderer="createRenderer" :render-mode="renderMode">
    <SceneUpdateProbe :record="record" />
  </SceneCanvas>
</template>
