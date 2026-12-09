import type { SceneObjectOptions } from "#src/models/SceneObjectOptions";
import type { Object3D } from "three/webgpu";

import { attachSceneObject } from "#src/internal/services/attachSceneObject";

// Attaches the object to the parent above the piece, and detaches and disposes it when the piece's scope ends
export const useSceneObject = (object: Object3D, options: SceneObjectOptions = {}): void => {
  attachSceneObject(object, options.owned);
};
