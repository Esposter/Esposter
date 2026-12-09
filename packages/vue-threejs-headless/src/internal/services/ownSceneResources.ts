import type { SceneObjectOptions } from "#src/models/SceneObjectOptions";

import { disposeSceneOwned } from "#src/internal/services/disposeSceneOwned";
import { onScopeDispose } from "vue";

// Disposes the resources a piece created, when its scope ends. An object's owned list takes this same path, so a piece
// Has one disposal path however it holds what it created
export const ownSceneResources = (owned: NonNullable<SceneObjectOptions["owned"]>): void => {
  onScopeDispose(() => {
    disposeSceneOwned(owned);
  });
};
