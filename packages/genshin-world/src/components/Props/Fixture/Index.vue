<script setup lang="ts">
import type { WorldCameraPose } from "#src/models/world/WorldCameraPose";

import { computeCameraRotation } from "#src/services/scene/computeCameraRotation";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { ACESFilmicToneMapping } from "three";
import { computed } from "vue";
import {
  SceneAmbientLight,
  SceneBoxGeometry,
  SceneCanvas,
  SceneDirectionalLight,
  SceneMesh,
  ScenePerspectiveCamera,
  SceneStandardMaterial,
} from "vue-threejs-headless";

interface Props {
  // The camera the box is drawn through, held still as a reference holds its own
  cameraPose: WorldCameraPose;
}

const { cameraPose } = defineProps<Props>();
const emit = defineEmits<{ ready: [] }>();
const cameraRotation = computed(() => computeCameraRotation(cameraPose));
</script>

<template>
  <SceneCanvas :create-renderer="createSceneRenderer" :tone-mapping="ACESFilmicToneMapping" @ready="emit('ready')">
    <ScenePerspectiveCamera
      :far="2000"
      :fov="cameraPose.fov"
      :position="cameraPose.position"
      :rotation="cameraRotation"
    />
    <SceneAmbientLight :intensity="0.6" />
    <SceneDirectionalLight :intensity="1.4" :position="[4, 6, 5]" />
    <!-- A unit box stretched to the prop's proportions -->
    <SceneMesh :scale="[1, 2, 1]">
      <SceneBoxGeometry />
      <SceneStandardMaterial color="#c9a25a" />
    </SceneMesh>
  </SceneCanvas>
</template>
