import type { SceneObjectOptions } from "#src/models/SceneObjectOptions";
import type { Object3D } from "three/webgpu";

import { disposeSceneOwned } from "#src/internal/services/disposeSceneOwned";
import { injectSceneParent } from "#src/internal/services/injectSceneParent";
import { onScopeDispose } from "vue";

// Attaches an object to the parent above the piece, and at the piece's scope end detaches it and disposes what it owns
export const attachSceneObject = (object: Object3D, owned: SceneObjectOptions["owned"] = []): void => {
  const parent = injectSceneParent();
  parent.add(object);
  onScopeDispose(() => {
    parent.remove(object);
    disposeSceneOwned(owned);
  });
};
