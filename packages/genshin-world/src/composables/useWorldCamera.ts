import type { WorldCameraOptions } from "#src/models/world/WorldCameraOptions";

import { Euler, MathUtils } from "three";
import { computed, watch } from "vue";

// The camera the world is drawn through: the one the enemies' name tags project through, where it stands in world
// Metres, which the world's host reads to know where a player is, the rotation a reference holds it still at, and the
// Frame owed to a canvas the pause was lifted from
export const useWorldCamera = ({ canvas, checkIsPaused, getCameraPose, origin }: WorldCameraOptions) => {
  const getCamera = () => canvas.value?.context.camera.value;
  const readCameraPosition = () => {
    const activeCamera = getCamera();
    return activeCamera ? activeCamera.position.clone().add(origin) : origin.clone();
  };
  const cameraRotation = computed(() => {
    const cameraPose = getCameraPose();
    return cameraPose
      ? new Euler(MathUtils.degToRad(cameraPose.pitch), MathUtils.degToRad(cameraPose.heading), 0, "YXZ")
      : undefined;
  });
  // A manual canvas draws only when advanced, so the frame the uncovered world is owed is drawn now, while the canvas
  // Is still manual: its render mode prop follows, and the canvas then draws on every tick
  watch(
    checkIsPaused,
    (newIsPaused) => {
      if (!newIsPaused) canvas.value?.context.advance();
    },
    { flush: "sync" },
  );
  return { cameraRotation, getCamera, readCameraPosition };
};
