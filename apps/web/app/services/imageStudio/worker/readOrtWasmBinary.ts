import type { ImageStudioFile } from "#src/models/imageStudio/ImageStudioFile";

import { readHeldBlob } from "#src/services/imageStudio/worker/readHeldBlob";

// The runtime's wasm, joined from its parts in the order they are given. Each part is read from the cache, so a part
// The cache lacks fails the load rather than downloading it here
export const readOrtWasmBinary = async (parts: ImageStudioFile[]): Promise<Uint8Array> => {
  const blobs = await Promise.all(parts.map(({ url }) => readHeldBlob(url)));
  return new Uint8Array(await new Blob(blobs).arrayBuffer());
};
