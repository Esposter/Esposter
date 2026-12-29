import type { SceneObject } from "#src/models/genshinAssets/shared/SceneObject";

import { SERIALIZED_POINTER_BYTES, SERIALIZED_WORD_BYTES } from "#src/services/genshinAssets/shared/constants";
import { readObjectPointer } from "#src/services/genshinAssets/shared/readObjectPointer";
import { toRightHanded } from "#src/services/genshinAssets/shared/toRightHanded";
import { toRightHandedRotation } from "#src/services/genshinAssets/shared/toRightHandedRotation";

const ROTATION_WORDS = 4;
const VECTOR_WORDS = 3;
// Where a transform stands under its parent, in three's axes, from its raw export: its game object, its rotation, its
// Position, its scale, its children as a count and a pointer each, then its parent
export const parseTransform = (
  bytes: Buffer,
): Pick<SceneObject, "gameObjectId" | "parentId" | "position" | "rotation" | "scale"> => {
  let offset = SERIALIZED_POINTER_BYTES;
  const readFloats = (count: number): number[] =>
    Array.from({ length: count }, () => {
      const value = bytes.readFloatLE(offset);
      offset += SERIALIZED_WORD_BYTES;
      return value;
    });
  const rotation = toRightHandedRotation(readFloats(ROTATION_WORDS));
  const position = toRightHanded(readFloats(VECTOR_WORDS));
  const [width = 1, height = 1, depth = 1] = readFloats(VECTOR_WORDS);
  const childCount = bytes.readInt32LE(offset);
  return {
    gameObjectId: readObjectPointer(bytes, 0).pathId,
    parentId: readObjectPointer(bytes, offset + SERIALIZED_WORD_BYTES + childCount * SERIALIZED_POINTER_BYTES).pathId,
    position,
    rotation,
    scale: [width, height, depth],
  };
};
