<script setup lang="ts">
import type { SceneClock } from "vue-threejs-headless";

import { BEFORE_LOOP_FRAME_PRIORITY } from "#src/services/constants";
import { useSceneFrame, useSceneFrameDrawn } from "vue-threejs-headless";

const emit = defineEmits<{ beforeLoop: [clock: SceneClock]; loop: [clock: SceneClock] }>();
// The canvas's frame events: `beforeLoop` ahead of every frame's steps, and `loop` once each frame is drawn
useSceneFrame((clock) => {
  emit("beforeLoop", clock);
}, BEFORE_LOOP_FRAME_PRIORITY);
useSceneFrameDrawn((clock) => {
  emit("loop", clock);
});
</script>

<template></template>
