import type { WatchHandle } from "vue";
import type { SceneContext } from "vue-threejs-headless";

import { defineStore } from "pinia";
import { Vector3 } from "three";
import { shallowRef, watch } from "vue";

// The camera the world is drawn through. The session root hands it the scene context its canvas emits as it mounts, and
// The features that project through the camera, or read where it stands in world metres, read it from here. It is the
// Session's:
// The context is cleared as the session stops, and the origin and the pause are read as each session starts, so a
// Second session takes the values its own host gives it
export const useWorldCameraStore = defineStore("world/camera", () => {
  const context = shallowRef<Pick<SceneContext, "advance" | "camera"> | undefined>(undefined);
  // The floating origin the camera's position is offset by, which is zero until the session starts
  let origin = new Vector3();
  let stopPauseWatch: undefined | WatchHandle;
  const getCamera = () => context.value?.camera.value;
  const readCameraPosition = () => {
    const activeCamera = getCamera();
    return activeCamera ? activeCamera.position.clone().add(origin) : origin.clone();
  };
  const setContext = (sceneContext: Pick<SceneContext, "advance" | "camera"> | undefined) => {
    context.value = sceneContext;
  };
  // A manual canvas draws only when advanced, so the frame the uncovered world is owed is drawn as the pause lifts,
  // While the canvas is still manual: its render mode prop follows, and the canvas then draws on every tick
  const start = (nextOrigin: Vector3, checkIsPaused: () => boolean): void => {
    origin = nextOrigin;
    stopPauseWatch = watch(
      checkIsPaused,
      (newIsPaused) => {
        if (!newIsPaused) context.value?.advance();
      },
      { flush: "sync" },
    );
  };
  const stop = (): void => {
    stopPauseWatch?.();
    stopPauseWatch = undefined;
    context.value = undefined;
  };
  return { getCamera, readCameraPosition, setContext, start, stop };
});
