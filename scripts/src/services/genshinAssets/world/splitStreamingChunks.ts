import type { StreamingChunk } from "#src/models/genshinAssets/world/StreamingChunk";
import type { StreamingIndexEntry } from "#src/models/genshinAssets/world/StreamingIndexEntry";

const BLOB_LENGTH_BYTES = 4;
// A StreamGen blob's chunks (`StreamGen/BigWorld_1_-2`, named by its path's hash), past its length word: each from
// Where the one before it ends to where its index says it does. What is left past the last fills the blob's last word
export const splitStreamingChunks = (blob: Buffer, entries: readonly StreamingIndexEntry[]): StreamingChunk[] => {
  const chunksBytes = blob.subarray(BLOB_LENGTH_BYTES);
  return entries.map(({ end, hash }, index) => ({
    bytes: chunksBytes.subarray(entries[index - 1]?.end ?? 0, end),
    hash,
  }));
};
