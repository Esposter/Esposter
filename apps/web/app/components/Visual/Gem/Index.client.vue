<script setup lang="ts">
import { ACESFilmicToneMapping } from "three/webgpu";
import { SceneCanvas, ScenePerspectiveCamera } from "vue-threejs-headless";

// The point the camera looks at and the orbit turns about, held once so the two cannot drift apart
const center: [number, number, number] = [0, 0.75, 0];
const cameraPosition: [number, number, number] = [2, 2, 6];
</script>

<template>
  <div>
    <SceneCanvas h-full w-full :clear-alpha="0" has-shadows :tone-mapping="ACESFilmicToneMapping">
      <ScenePerspectiveCamera :far="100" :fov="75" :look-at="center" :position="cameraPosition" />
      <VisualGemControls :target="center" />
      <VisualGemScene />
    </SceneCanvas>
  </div>
</template>
