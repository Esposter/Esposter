import { MAX_RESOURCE_CONTENT_SIZE } from "#shared/services/resource/constants";

// The inflation is counted as it streams.
// So an archive that expands past the content limit stops at the chunk it crosses rather than filling the heap.
// Leaving the loop cancels the stream, so nothing past it is inflated.
export const gunzipWithinLimit = async (compressedContent: Uint8Array<ArrayBuffer>) => {
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let length = 0;
  for await (const chunk of new Blob([compressedContent]).stream().pipeThrough(new DecompressionStream("gzip"))) {
    length += chunk.byteLength;
    if (length > MAX_RESOURCE_CONTENT_SIZE) throw new RangeError(`inflated past ${MAX_RESOURCE_CONTENT_SIZE} bytes`);
    chunks.push(chunk);
  }
  return new Blob(chunks).text();
};
