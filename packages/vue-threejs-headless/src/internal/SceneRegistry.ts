import type { SceneFrameCallback } from "#src/models/SceneFrameCallback";
import type { PerspectiveCamera } from "three/webgpu";
import type { ShallowRef } from "vue";

// What a canvas keeps for the pieces under it: their frame callbacks, their cameras and the draws pieces may replace
export interface SceneRegistry {
  camera: ShallowRef<PerspectiveCamera | undefined>;
  cameras: Set<PerspectiveCamera>;
  draws: Set<() => boolean>;
  frames: Set<SceneFrameCallback>;
  framesDrawn: Set<SceneFrameCallback>;
}
