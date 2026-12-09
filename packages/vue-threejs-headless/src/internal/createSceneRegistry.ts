import type { SceneRegistry } from "#src/internal/SceneRegistry";
import type { PerspectiveCamera } from "three/webgpu";

import { shallowRef } from "vue";

// One registry per canvas, so two canvases share no frame, camera or draw
export const createSceneRegistry = (): SceneRegistry => ({
  camera: shallowRef<PerspectiveCamera>(),
  cameras: new Set(),
  draws: new Set(),
  frames: new Set(),
  framesDrawn: new Set(),
});
