<script setup lang="ts">
import type { BufferGeometry, Material, WebGPURenderer } from "three/webgpu";

import SceneBoxGeometry from "#src/components/SceneBoxGeometry.vue";
import SceneCanvas from "#src/components/SceneCanvas.vue";
import SceneMesh from "#src/components/SceneMesh.vue";
import ScenePerspectiveCamera from "#src/components/ScenePerspectiveCamera.vue";
import SceneStandardMaterial from "#src/components/SceneStandardMaterial.vue";
import { SceneRenderMode } from "#src/models/SceneRenderMode";

interface Props {
  createRenderer: (canvas: HTMLCanvasElement) => WebGPURenderer;
  geometry?: BufferGeometry | undefined;
  hasParts?: true | undefined;
  isCastingShadow?: true | undefined;
  isReceivingShadow?: true | undefined;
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
    <SceneMesh v-if="show" :geometry :is-casting-shadow :is-receiving-shadow :material :user-data>
      <template v-if="hasParts">
        <SceneBoxGeometry />
        <SceneStandardMaterial color="#c9a25a" />
      </template>
    </SceneMesh>
  </SceneCanvas>
</template>
