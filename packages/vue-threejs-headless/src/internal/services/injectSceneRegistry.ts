import type { SceneRegistry } from "#src/internal/models/SceneRegistry";

import { SCENE_REGISTRY_KEY } from "#src/internal/services/constants";
import { SceneParentMissingError } from "#src/models/SceneParentMissingError";

// oxlint-disable-next-line no-restricted-imports -- exception: a piece reads the canvas above it
import { inject } from "vue";

// An undefined inject is a miss: a piece with no canvas above it throws the named error, not an undefined registry
export const injectSceneRegistry = (): SceneRegistry => {
  const registry = inject(SCENE_REGISTRY_KEY, undefined);
  if (!registry) throw new SceneParentMissingError();

  return registry;
};
