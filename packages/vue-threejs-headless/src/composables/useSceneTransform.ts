import type { SceneTransform } from "#src/models/SceneTransform";
import type { Object3D } from "three/webgpu";

import { watchEffect } from "vue";

// Applies a piece's transform props to its object, now and on each change. The object is the same one throughout:
// A changed prop moves it and is never a reason to make another
export const useSceneTransform = (object: Object3D, transform: () => SceneTransform): void => {
  watchEffect(() => {
    const { position, renderOrder, rotation, scale, visible } = transform();
    if (position) object.position.set(...position);
    if (rotation) object.rotation.set(...rotation);
    if (scale) object.scale.set(...scale);
    if (visible !== undefined) object.visible = visible;
    if (renderOrder !== undefined) object.renderOrder = renderOrder;
  });
};
