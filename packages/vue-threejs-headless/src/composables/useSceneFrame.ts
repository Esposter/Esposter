import type { SceneFrameCallback } from "#src/models/SceneFrameCallback";

import { injectSceneRegistry } from "#src/internal/services/injectSceneRegistry";
import { onScopeDispose } from "vue";

// A callback that runs before each frame's draw, lowest priority first and in registration order within one, and stops
// When its piece unmounts. The default is 0, so a callback at -1 runs before the callbacks that take the default
export const useSceneFrame = (callback: SceneFrameCallback, priority = 0): void => {
  const registry = injectSceneRegistry();
  const entry = { callback, priority };
  // Inserted after the last entry of the same or a lower priority, so the list stays sorted as it grows
  const index = registry.frames.findLastIndex((frame) => frame.priority <= priority) + 1;
  registry.frames = registry.frames.toSpliced(index, 0, entry);
  onScopeDispose(() => {
    registry.frames = registry.frames.filter((frame) => frame !== entry);
  });
};
