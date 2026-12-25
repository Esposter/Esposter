import type { SceneObject } from "#src/models/genshinAssets/shared/SceneObject";

// What a prefab's root is chosen by: a scene object's name, the block holding it, its game object and its parent
export type NamedObject = Pick<SceneObject, "block" | "gameObjectId" | "name" | "parentId">;
