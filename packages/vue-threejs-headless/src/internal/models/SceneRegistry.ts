import type { SceneFrameCallback } from "#src/models/SceneFrameCallback";
import type { PerspectiveCamera } from "three/webgpu";
import type { ShallowRef } from "vue";

// What a canvas keeps for the pieces under it: their frame callbacks, their cameras and the draws a piece may replace.
// Each frame callback and draw is held in its own entry, so a function registered twice is two entries,
// And each scope removes its own. The frame list is sorted by priority, and each change to it replaces the array
export interface SceneRegistry {
  camera: ShallowRef<PerspectiveCamera | undefined>;
  cameras: Set<PerspectiveCamera>;
  draws: { draw: () => boolean }[];
  frames: { callback: SceneFrameCallback; priority: number }[];
  framesDrawn: Set<{ callback: SceneFrameCallback }>;
  isDisposed: boolean;
}
