import type { SceneContext } from "#src/models/SceneContext";

import { SCENE_CONTEXT_KEY } from "#src/internal/services/constants";
import { SceneParentMissingError } from "#src/models/SceneParentMissingError";

// oxlint-disable-next-line no-restricted-imports -- exception: a piece reads the canvas above it
import { inject } from "vue";

// The canvas above a piece. A piece reads the renderer, the scene, the size or the camera through it
export const useSceneContext = (): SceneContext => {
  const context = inject(SCENE_CONTEXT_KEY, undefined);
  if (!context) throw new SceneParentMissingError();

  return context;
};
