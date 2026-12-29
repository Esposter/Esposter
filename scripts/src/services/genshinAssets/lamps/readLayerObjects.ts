import type { SerializedObject } from "#src/models/genshinAssets/lamps/SerializedObject";

import { SerializedClassId } from "#src/services/genshinAssets/lamps/SerializedClassId";

// A layer's objects of one class, each as its path ID and its bytes
export const readLayerObjects = (
  objects: readonly SerializedObject[],
  className: keyof typeof SerializedClassId,
): { bytes: Buffer; pathId: string }[] =>
  objects
    .filter(({ classId }) => classId === SerializedClassId[className])
    .map(({ bytes, pathId }) => ({ bytes: Buffer.from(bytes, "base64"), pathId }));
