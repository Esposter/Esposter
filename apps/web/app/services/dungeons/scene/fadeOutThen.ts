import type { SceneWithPlugins } from "vue-phaserjs";

import { getResultAsync, noop } from "@esposter/shared";
import { Cameras } from "phaser";
import { useCameraStore } from "vue-phaserjs";

// Phaser calls its listener and drops what it returns, and the action can reject, such as a scene switch after the
// Game has gone. Terminating the action here is what turns that into a line on the console rather than a screen left
// Faded out with nothing behind it
export const fadeOutThen = (scene: SceneWithPlugins, action: () => Promise<unknown>, durationMs?: number) => {
  const cameraStore = useCameraStore();
  const { fadeOut } = cameraStore;
  fadeOut(scene, durationMs);
  scene.cameras.main.once(Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () =>
    getResultAsync(action).match(noop, console.error),
  );
};
