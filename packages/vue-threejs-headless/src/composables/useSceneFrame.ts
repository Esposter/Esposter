import type { SceneFrameCallback } from "#src/models/SceneFrameCallback";

import { injectSceneRegistry } from "#src/internal/services/injectSceneRegistry";
import { onScopeDispose } from "vue";

// A callback that runs before each frame's draw, in the order it was registered, and stops when its piece unmounts
export const useSceneFrame = (callback: SceneFrameCallback): void => {
  const { frames } = injectSceneRegistry();
  const entry = { callback };
  frames.add(entry);
  onScopeDispose(() => {
    frames.delete(entry);
  });
};
