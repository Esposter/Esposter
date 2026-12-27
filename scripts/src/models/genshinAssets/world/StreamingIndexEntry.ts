// A chunk of a StreamGen blob by the 64-bit hash that names it, and where it ends, counted from past the blob's own
// Length word. It starts where the entry before it ends, and the first at the blob's start
export interface StreamingIndexEntry {
  end: number;
  hash: bigint;
}
