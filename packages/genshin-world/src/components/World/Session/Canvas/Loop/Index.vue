<script setup lang="ts">
import type { SceneClock, SceneContext } from "vue-threejs-headless";

import { BEFORE_LOOP_FRAME_PRIORITY } from "#src/services/constants";
import { onUnmounted } from "vue";
import { useSceneContext, useSceneFrame, useSceneFrameDrawn } from "vue-threejs-headless";

const emit = defineEmits<{
  beforeLoop: [clock: SceneClock];
  context: [context: SceneContext | undefined];
  loop: [clock: SceneClock];
}>();
// The canvas's context is handed up as this child mounts, the first child a canvas mounts once its renderer is ready,
// And taken back as it unmounts, since this component reads no store
emit("context", useSceneContext());
onUnmounted(() => {
  emit("context", undefined);
});
// The canvas's frame events: `beforeLoop` ahead of every frame's steps, and `loop` once each frame is drawn
useSceneFrame((clock) => {
  emit("beforeLoop", clock);
}, BEFORE_LOOP_FRAME_PRIORITY);
useSceneFrameDrawn((clock) => {
  emit("loop", clock);
});
</script>

<template></template>
