import type { SceneObjectOptions } from "#src/models/SceneObjectOptions";

// Disposes each resource the piece owns that has a dispose. The package never disposes a resource a piece was handed
export const disposeSceneOwned = (owned: NonNullable<SceneObjectOptions["owned"]>): void => {
  for (const resource of owned) resource.dispose?.();
};
