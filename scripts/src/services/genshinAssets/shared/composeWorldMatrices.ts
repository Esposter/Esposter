import type { SceneObject } from "#src/models/genshinAssets/shared/SceneObject";
import type { Matrix4 } from "three";

import { toObjectKey } from "#src/services/genshinAssets/shared/toObjectKey";
import { toPlaceMatrix } from "#src/services/genshinAssets/shared/toPlaceMatrix";

// What of an object its place in the world is composed from
type PlacedObject = Pick<
  SceneObject,
  "file" | "parentFile" | "parentId" | "position" | "rotation" | "scale" | "transformId"
>;
// Every object's world matrix by its file and transform's path ID: its local transform composed with each parent's up
// To the highest one the dump holds, its parent's file included, as Unity composes a Transform
export const composeWorldMatrices = (objects: readonly PlacedObject[]): Map<string, Matrix4> => {
  const keyObjectMap = new Map(objects.map((object) => [toObjectKey(object.file, object.transformId), object]));
  const keyWorldMatrixMap = new Map<string, Matrix4>();
  const getWorldMatrix = (object: PlacedObject, visitedKeys: ReadonlySet<string>): Matrix4 => {
    const { file, parentFile, parentId, transformId } = object;
    const key = toObjectKey(file, transformId);
    const cached = keyWorldMatrixMap.get(key);
    if (cached) return cached;
    const local = toPlaceMatrix(object);
    const parentKey = toObjectKey(parentFile, parentId);
    const parent = keyObjectMap.get(parentKey);
    // A chain that loops back on itself composes no further than where it closes
    const world =
      parent && !visitedKeys.has(parentKey)
        ? getWorldMatrix(parent, new Set([...visitedKeys, key]))
            .clone()
            .multiply(local)
        : local;
    keyWorldMatrixMap.set(key, world);
    return world;
  };
  for (const object of objects) getWorldMatrix(object, new Set());
  return keyWorldMatrixMap;
};
