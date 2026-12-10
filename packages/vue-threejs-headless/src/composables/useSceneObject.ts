import type { SceneTransform } from "#src/models/SceneTransform";
import type { Object3D } from "three/webgpu";
import type { MaybeRefOrGetter } from "vue";

import { attachSceneObject } from "#src/internal/services/attachSceneObject";

// Attaches the object, or the object a ref or getter yields when it arrives, to the parent above the piece, applies its
// Transform, and detaches it when the piece's scope ends. The piece never disposes the object: its owner does
export const useSceneObject = (
  object: MaybeRefOrGetter<Object3D | undefined>,
  transform?: () => SceneTransform,
): void => {
  attachSceneObject(object, transform);
};
