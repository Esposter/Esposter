// One chunk of a StreamGen blob: its bytes, and the 64-bit hash the blob's index and its cells name it by
export interface StreamingChunk {
  bytes: Buffer;
  hash: bigint;
}
