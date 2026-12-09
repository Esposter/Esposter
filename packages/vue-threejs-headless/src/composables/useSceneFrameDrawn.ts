import type { SceneFrameCallback } from "#src/models/SceneFrameCallback";

import { injectSceneRegistry } from "#src/internal/services/injectSceneRegistry";
import { onScopeDispose } from "vue";

// A callback that runs after each frame's draw, for a piece that reads what was drawn
export const useSceneFrameDrawn = (callback: SceneFrameCallback): void => {
  const { framesDrawn } = injectSceneRegistry();
  const entry = { callback };
  framesDrawn.add(entry);
  onScopeDispose(() => {
    framesDrawn.delete(entry);
  });
};
