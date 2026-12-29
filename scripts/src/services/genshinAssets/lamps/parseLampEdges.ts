import { getMonoBehaviourFieldsOffset } from "#src/services/genshinAssets/shared/getMonoBehaviourFieldsOffset";
import { createWordReader } from "#src/services/genshinAssets/world/createWordReader";

// The planes a light's own script stops it at, in the light's axes: a point's x, y and z by the first three numbers and
// The fourth added runs from nought, where none of the light passes, to one, where all of it does
export const parseLampEdges = (bytes: Buffer): [x: number, y: number, z: number, offset: number][] => {
  const { readFloat, readList, readNumber } = createWordReader(bytes, getMonoBehaviourFieldsOffset(bytes));
  // A number this does not read
  readNumber();
  return readList(() => [readFloat(), readFloat(), readFloat(), readFloat()]);
};
