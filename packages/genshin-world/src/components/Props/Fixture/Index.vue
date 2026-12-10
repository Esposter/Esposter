<script setup lang="ts">
import type { WorldCameraPose } from "#src/models/world/WorldCameraPose";

import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { ACESFilmicToneMapping, Euler, MathUtils, Quaternion } from "three";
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
// A transform takes an XYZ rotation, so the pose's YXZ rotation is converted through a quaternion
const cameraRotation = computed((): [number, number, number] => {
  const quaternion = new Quaternion().setFromEuler(
    new Euler(MathUtils.degToRad(cameraPose.pitch), MathUtils.degToRad(cameraPose.heading), 0, "YXZ"),
  );
  const rotation = new Euler().setFromQuaternion(quaternion, "XYZ");
  return [rotation.x, rotation.y, rotation.z];
});
</script>

<template>
  <SceneCanvas
    class="props-fixture"
    :create-renderer="createSceneRenderer"
    :tone-mapping="ACESFilmicToneMapping"
    @ready="emit('ready')"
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

<style scoped>
/* The game screen's own box, 1920 by 1080 units, so the canvas is drawn at the frame's size and not the page's */
.props-fixture {
  height: 1080px;
  width: 1920px;
}
</style>
