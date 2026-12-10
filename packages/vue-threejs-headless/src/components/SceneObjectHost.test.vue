<script setup lang="ts">
import type { Mesh, Object3D, WebGPURenderer } from "three/webgpu";

import SceneCanvas from "#src/components/SceneCanvas.vue";
import SceneObject from "#src/components/SceneObject.vue";
import ScenePerspectiveCamera from "#src/components/ScenePerspectiveCamera.vue";
import { SceneRenderMode } from "#src/models/SceneRenderMode";

interface Entry {
  key: string;
  object: Object3D;
}

interface Props {
  createRenderer: (canvas: HTMLCanvasElement) => WebGPURenderer;
  entries?: Entry[] | undefined;
  mesh?: Mesh | undefined;
  position?: readonly [number, number, number] | undefined;
  visible?: boolean | undefined;
}

defineProps<Props>();
const renderMode = SceneRenderMode.Manual;
</script>

<template>
  <SceneCanvas :create-renderer="createRenderer" :render-mode="renderMode">
    <ScenePerspectiveCamera />
    <SceneObject v-for="entry in entries" :key="entry.key" :object="entry.object" />
    <SceneObject v-if="visible && mesh" :object="mesh" :position="position" />
  </SceneCanvas>
</template>
