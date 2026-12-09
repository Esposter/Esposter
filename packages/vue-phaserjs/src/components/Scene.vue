<script setup lang="ts">
import type { SceneEmits } from "#src/models/scene/SceneEmits";
import type { SceneProps } from "#src/models/scene/SceneProps";
import type { VNode } from "vue";

import { useGame } from "#src/composables/useGame";
import { ExternalSceneStore } from "#src/services/ExternalSceneStore";
import { runSceneShutdown } from "#src/services/hooks/runSceneShutdown";
import { createSceneClass } from "#src/services/shared/createSceneClass";
import { getScene } from "#src/services/shared/getScene";
import { InjectionKeyMap } from "#src/services/shared/InjectionKeyMap";
import { stopStartedScene } from "#src/services/shared/stopStartedScene";
import { useCameraStore } from "#src/store/camera";
import { usePhaserStore } from "#src/store/index";
import { useInputStore } from "#src/store/input";
import { getResult } from "@esposter/shared";
import { Cameras, Scenes } from "phaser";
import { storeToRefs } from "pinia";

// oxlint-disable-next-line no-restricted-imports -- exception: a game object under a Scene belongs to it
import { computed, onMounted, onUnmounted, provide } from "vue";

defineSlots<{ default: () => VNode }>();
const { autoStart, sceneKey } = defineProps<SceneProps>();
const emit = defineEmits<SceneEmits>();
const phaserStore = usePhaserStore();
const { checkIsSameScene, switchToScene } = phaserStore;
const cameraStore = useCameraStore();
const { isFading } = storeToRefs(cameraStore);
const inputStore = useInputStore();
const { isInputActive } = storeToRefs(inputStore);
const { parallelSceneKeys } = storeToRefs(phaserStore);
const isActive = computed(() => checkIsSameScene(sceneKey) || parallelSceneKeys.value.includes(sceneKey));
const fadeStartListener = () => {
  isInputActive.value = false;
};
const fadeInCompleteListener = () => {
  isFading.value = false;
  isInputActive.value = true;
};
const fadeOutCompleteListener = () => {
  isFading.value = false;
};
const cameraFadeListeners = [
  [Cameras.Scene2D.Events.FADE_IN_START, fadeStartListener],
  [Cameras.Scene2D.Events.FADE_IN_COMPLETE, fadeInCompleteListener],
  [Cameras.Scene2D.Events.FADE_OUT_START, fadeStartListener],
  [Cameras.Scene2D.Events.FADE_OUT_COMPLETE, fadeOutCompleteListener],
] as const;
const NewScene = createSceneClass(sceneKey, {
  onCreate: (scene) => {
    emit("create", scene);
    for (const [event, listener] of cameraFadeListeners) scene.cameras.main.on(event, listener);
    isInputActive.value = true;
  },
  onInit: (scene) => emit("init", scene),
  onPreload: (scene) => emit("preload", scene),
  onUpdate: (scene, time, delta) => emit("update", scene, time, delta),
});

const readyListener = () => {
  ExternalSceneStore.sceneReadyMap.set(sceneKey, true);
};

const shutdownListener = () => {
  const scene = getScene(sceneKey);
  runSceneShutdown(scene);
  for (const [event, listener] of cameraFadeListeners) scene.cameras.main.off(event, listener);
  emit("shutdown", scene);
};
// Only the component that added the scene may remove it, so a second component with the same key cannot take it away
let isSceneAdded = false;
onMounted(async () => {
  const game = useGame();
  const scene = getResult(() => game.scene.add(sceneKey, NewScene)).match(
    (addedScene) => addedScene,
    (error) => {
      console.error(`Failed to add scene: ${sceneKey}`, error);
      return null;
    },
  );
  if (!scene) return;
  isSceneAdded = true;
  scene.events.on(Scenes.Events.READY, readyListener);
  scene.events.on(Scenes.Events.SHUTDOWN, shutdownListener);
  if (autoStart) await switchToScene(sceneKey);
});

onUnmounted(() => {
  if (!isSceneAdded) return;

  const game = useGame();
  // Removing a scene destroys it without the shutdown its hooks and ready flag wait on, so a started one stops first
  stopStartedScene(game, sceneKey);
  const scene = getScene(sceneKey);
  scene.events.off(Scenes.Events.READY, readyListener);
  scene.events.off(Scenes.Events.SHUTDOWN, shutdownListener);
  game.scene.remove(sceneKey);
});
provide(InjectionKeyMap.SceneKey, sceneKey);
</script>

<template>
  <slot v-if="isActive" />
</template>
