import { SERIALIZED_POINTER_BYTES, SERIALIZED_WORD_BYTES } from "#src/services/genshinAssets/shared/constants";

// Past a game object's name, aligned to a word, stands its tag, two bytes, and then whether it is switched on
const ACTIVE_OFFSET = 2;
// A game object's name and whether it is switched on, from its raw export: its components as a count and a pointer
// Each, its layer, then its name as a length and that many bytes
export const parseGameObject = (bytes: Buffer): { isActive: boolean; name: string } => {
  const layerOffset = SERIALIZED_WORD_BYTES + bytes.readInt32LE(0) * SERIALIZED_POINTER_BYTES;
  const nameOffset = layerOffset + SERIALIZED_WORD_BYTES * 2;
  const nameEnd = nameOffset + bytes.readInt32LE(layerOffset + SERIALIZED_WORD_BYTES);
  const tagOffset = Math.ceil(nameEnd / SERIALIZED_WORD_BYTES) * SERIALIZED_WORD_BYTES;
  return {
    isActive: bytes.readUInt8(tagOffset + ACTIVE_OFFSET) !== 0,
    name: bytes.toString("utf8", nameOffset, nameEnd),
  };
};
