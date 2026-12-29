import type { SerializedClassId } from "#src/models/genshinAssets/lamps/SerializedClassId";
import type { SerializedObject } from "#src/models/genshinAssets/lamps/SerializedObject";

// A layer's objects of one class, each as its path ID and its bytes
export const readLayerObjects = (
  objects: readonly SerializedObject[],
  layerClassId: SerializedClassId,
): { bytes: Buffer; pathId: string }[] =>
  objects
    .filter(({ classId }) => classId === layerClassId)
    .map(({ bytes, pathId }) => ({ bytes: Buffer.from(bytes, "base64"), pathId }));
