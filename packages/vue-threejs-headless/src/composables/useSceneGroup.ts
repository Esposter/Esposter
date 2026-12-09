import type { SceneObjectOptions } from "#src/models/SceneObjectOptions";
import type { Group } from "three/webgpu";

import { attachSceneObject } from "#src/internal/services/attachSceneObject";
import { SCENE_PARENT_KEY } from "#src/internal/services/constants";

// oxlint-disable-next-line no-restricted-imports -- exception: a group provides itself to the pieces beneath it
import { provide } from "vue";

// A group piece attaches its group like any object, and provides it as the parent of the pieces beneath it
export const useSceneGroup = (group: Group, options: SceneObjectOptions = {}): void => {
  attachSceneObject(group, options.owned);
  provide(SCENE_PARENT_KEY, group);
};
