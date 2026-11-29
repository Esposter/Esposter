import { PNG_CHUNK_OVERHEAD_BYTES } from "#src/constants";
import { computeCrc32 } from "#src/png/computeCrc32";

// A PNG chunk: its data's length, its four-letter type, its data, then the CRC-32 over the type and the data
export const createPngChunk = (type: string, data: Uint8Array): Uint8Array => {
  const chunk = new Uint8Array(data.byteLength + PNG_CHUNK_OVERHEAD_BYTES);
  const view = new DataView(chunk.buffer);
  view.setUint32(0, data.byteLength);
  chunk.set(new TextEncoder().encode(type), 4);
  chunk.set(data, 8);
  view.setUint32(chunk.byteLength - 4, computeCrc32(chunk.subarray(4, chunk.byteLength - 4)));
  return chunk;
};
