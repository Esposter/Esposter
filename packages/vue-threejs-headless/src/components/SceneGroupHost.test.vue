<script setup lang="ts">
import type { WebGPURenderer } from "three/webgpu";

import SceneBoxGeometry from "#src/components/SceneBoxGeometry.vue";
import SceneCanvas from "#src/components/SceneCanvas.vue";
import SceneGroup from "#src/components/SceneGroup.vue";
import SceneMesh from "#src/components/SceneMesh.vue";
import ScenePerspectiveCamera from "#src/components/ScenePerspectiveCamera.vue";
import SceneStandardMaterial from "#src/components/SceneStandardMaterial.vue";
import { SceneRenderMode } from "#src/models/SceneRenderMode";

interface Props {
  createRenderer: (canvas: HTMLCanvasElement) => WebGPURenderer;
  material?: boolean | undefined;
  position?: readonly [number, number, number] | undefined;
  userData?: Record<string, unknown> | undefined;
  width: number;
}

defineProps<Props>();
const renderMode = SceneRenderMode.Manual;
</script>

<template>
  <SceneCanvas :create-renderer :render-mode>
    <ScenePerspectiveCamera />
    <SceneGroup :position :user-data>
      <SceneMesh>
        <SceneBoxGeometry :width />
        <SceneStandardMaterial v-if="material" color="#c9a25a" />
      </SceneMesh>
    </SceneGroup>
  </SceneCanvas>
</template>
