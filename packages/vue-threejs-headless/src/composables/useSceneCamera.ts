import type { SceneObjectOptions } from "#src/models/SceneObjectOptions";
import type { PerspectiveCamera } from "three/webgpu";

import { attachSceneObject } from "#src/internal/attachSceneObject";
import { injectSceneRegistry } from "#src/internal/injectSceneRegistry";
import { onScopeDispose } from "vue";

// A camera piece attaches its camera and makes it the canvas's active camera while mounted.
// When it unmounts, the previous camera becomes active again
export const useSceneCamera = (camera: PerspectiveCamera, options: SceneObjectOptions = {}): void => {
  const registry = injectSceneRegistry();
  attachSceneObject(camera, options.owned);
  registry.cameras.add(camera);
  registry.camera.value = camera;
  onScopeDispose(() => {
    registry.cameras.delete(camera);
    registry.camera.value = [...registry.cameras].at(-1);
  });
};
