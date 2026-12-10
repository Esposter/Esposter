import type { SceneTransform } from "#src/models/SceneTransform";
import type { Group } from "three/webgpu";

import { attachSceneObject } from "#src/internal/services/attachSceneObject";
import { SCENE_PARENT_KEY } from "#src/internal/services/constants";

// oxlint-disable-next-line no-restricted-imports -- exception: a group provides itself to the pieces beneath it
import { provide } from "vue";

// A group piece attaches its group like any object, and provides it as the parent of the pieces beneath it
export const useSceneGroup = (group: Group, transform?: () => SceneTransform): void => {
  attachSceneObject(group, transform);
  provide(SCENE_PARENT_KEY, group);
};
