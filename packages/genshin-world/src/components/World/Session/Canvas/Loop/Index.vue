<script setup lang="ts">
import type { SceneClock } from "vue-threejs-headless";

import { useSceneFrame, useSceneFrameDrawn } from "vue-threejs-headless";

const emit = defineEmits<{ beforeLoop: [clock: SceneClock]; loop: [clock: SceneClock] }>();
// The canvas's frame events: `beforeLoop` ahead of every frame's steps, and `loop` once each frame is drawn. The steps
// Run at a priority below the camera's, so the session's steps land before the camera follows the character
const BEFORE_LOOP_FRAME_PRIORITY = -2;
useSceneFrame((clock) => {
  emit("beforeLoop", clock);
}, BEFORE_LOOP_FRAME_PRIORITY);
useSceneFrameDrawn((clock) => {
  emit("loop", clock);
});
</script>

<template></template>
