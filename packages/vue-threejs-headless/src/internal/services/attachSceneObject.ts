import type { SceneTransform } from "#src/models/SceneTransform";
import type { Object3D } from "three/webgpu";
import type { MaybeRefOrGetter } from "vue";

import { injectSceneParent } from "#src/internal/services/injectSceneParent";
import { onScopeDispose, toValue, watch } from "vue";

// Attaches the object the source yields to the parent above the piece, and at the piece's scope end detaches the one
// Attached. A source that yields a new object detaches the one it replaces, and a source yielding nothing attaches
// Nothing. A transform is applied to the attached object now and on each change, so a changed prop moves it and never
// Makes another
export const attachSceneObject = (
  object: MaybeRefOrGetter<Object3D | undefined>,
  transform?: () => SceneTransform,
): void => {
  const parent = injectSceneParent();
  let attached: Object3D | undefined;
  const attachCurrent = (next: Object3D | undefined): void => {
    if (attached) parent.remove(attached);
    attached = next;
    if (next) parent.add(next);
  };
  watch(() => toValue(object), attachCurrent, { immediate: true });
  onScopeDispose(() => {
    if (attached) parent.remove(attached);
  });
  if (transform)
    watch(
      () => [toValue(object), transform()] as const,
      ([target, { isVisible, position, renderOrder, rotation, scale }]) => {
        if (!target) return;
        if (position) target.position.set(...position);
        if (rotation) target.rotation.set(...rotation);
        if (scale) target.scale.set(...scale);
        if (isVisible !== undefined) target.visible = isVisible;
        if (renderOrder !== undefined) target.renderOrder = renderOrder;
      },
      { immediate: true },
    );
};
