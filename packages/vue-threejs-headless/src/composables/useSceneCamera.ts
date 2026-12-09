import type { SceneObjectOptions } from "#src/models/SceneObjectOptions";
import type { PerspectiveCamera } from "three/webgpu";

import { useSceneContext } from "#src/composables/useSceneContext";
import { attachSceneObject } from "#src/internal/services/attachSceneObject";
import { injectSceneRegistry } from "#src/internal/services/injectSceneRegistry";
import { setCameraAspect } from "#src/internal/services/setCameraAspect";
import { onScopeDispose } from "vue";

// A camera piece attaches its camera and makes it the canvas's active camera while mounted.
// When it unmounts, the previous camera becomes active again
export const useSceneCamera = (camera: PerspectiveCamera, options: SceneObjectOptions = {}): void => {
  const registry = injectSceneRegistry();
  const { size } = useSceneContext();
  attachSceneObject(camera, options.owned);
  // A camera attached after the last resize takes the canvas's aspect now: no resize reaches it before its first frame
  if (size.height > 0 && size.width > 0) setCameraAspect(camera, size);
  registry.cameras.add(camera);
  registry.camera.value = camera;
  onScopeDispose(() => {
    registry.cameras.delete(camera);
    registry.camera.value = [...registry.cameras].at(-1);
  });
};
