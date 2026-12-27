import type { StreamingIndexEntry } from "#src/models/genshinAssets/world/StreamingIndexEntry";

import { getMonoBehaviourFieldsOffset } from "#src/services/genshinAssets/shared/getMonoBehaviourFieldsOffset";

const WORD = 4;
// Each entry is where the chunk ends in its data blob and a 64-bit hash naming the chunk
const ENTRY_BYTES = 12;
// A streaming index's chunks in the blob's order, read from its MonoBehaviour's raw export (`BigWorld_1_-2_Index`):
// Past its name, a count, then per chunk where it ends in the StreamGen blob the index is named for, and its hash
export const parseStreamingIndex = (bytes: Buffer): StreamingIndexEntry[] => {
  const countOffset = getMonoBehaviourFieldsOffset(bytes);
  const count = bytes.readUInt32LE(countOffset);
  return Array.from({ length: count }, (_value, index) => {
    const entryOffset = countOffset + WORD + index * ENTRY_BYTES;
    return { end: bytes.readUInt32LE(entryOffset), hash: bytes.readBigUInt64LE(entryOffset + WORD) };
  });
};
