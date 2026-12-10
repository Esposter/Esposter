import type { SceneFrameCallback } from "#src/models/SceneFrameCallback";

import { injectSceneRegistry } from "#src/internal/services/injectSceneRegistry";
import { onScopeDispose } from "vue";

// A callback that runs before each frame's draw, lowest priority first and in registration order within one, and stops
// when its piece unmounts. The default is 0, so a callback at -1 runs before the callbacks that take the default
export const useSceneFrame = (callback: SceneFrameCallback, priority = 0): void => {
  const { frames } = injectSceneRegistry();
  const entry = { callback, priority };
  frames.add(entry);
  onScopeDispose(() => {
    frames.delete(entry);
  });
};
