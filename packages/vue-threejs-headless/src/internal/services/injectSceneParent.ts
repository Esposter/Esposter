import type { Object3D } from "three/webgpu";

import { SCENE_PARENT_KEY } from "#src/internal/services/constants";
import { SceneParentMissingError } from "#src/models/SceneParentMissingError";

// oxlint-disable-next-line no-restricted-imports -- exception: a piece reads the canvas above it
import { inject } from "vue";

// The object a piece attaches to: the scene root under the canvas, or the group above it
export const injectSceneParent = (): Object3D => {
  const parent = inject(SCENE_PARENT_KEY, undefined);
  if (!parent) throw new SceneParentMissingError();

  return parent;
};
