<script setup lang="ts">
import type { WorldCameraPose } from "#src/models/world/WorldCameraPose";

import { computeCameraRotation } from "#src/services/scene/computeCameraRotation";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { SceneContextKey } from "#src/services/scene/SceneContextKey";
import { ACESFilmicToneMapping } from "three";

/* oxlint-disable-next-line no-restricted-imports -- exception: the parity page reads the box's renderer and scene
   with no prop for a host to see */
import { computed, inject, useTemplateRef } from "vue";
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
// The parity page provides the scene context and reads what a scene renders with through it. The box has no post pass,
// So it hands up what its canvas renders with on the canvas's ready event, as a post chain does
const sceneContext = inject(SceneContextKey, null);
const sceneCanvas = useTemplateRef<InstanceType<typeof SceneCanvas>>("sceneCanvas");
const onReady = () => {
  const context = sceneCanvas.value?.context;
  if (sceneContext && context?.camera.value)
    sceneContext.value = {
      camera: context.camera.value,
      occlusionRadius: 0,
      renderer: context.renderer,
      scene: context.scene,
    };
  emit("ready");
};
</script>

<template>
  <SceneCanvas
    ref="sceneCanvas"
    :create-renderer="createSceneRenderer"
    :tone-mapping="ACESFilmicToneMapping"
    @ready="onReady()"
  >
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
