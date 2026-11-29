import type { R2MultipartUpload, R2UploadedPart } from "@cloudflare/workers-types";

import { MIN_UPLOAD_PART_BYTES } from "#src/services/user/constants";

// The archive is read a part at a time: a part is sent once it reaches the minimum, so the upload holds one part at
// Most
export const uploadParts = async (
  upload: R2MultipartUpload,
  archive: AsyncIterable<Uint8Array>,
): Promise<R2UploadedPart[]> => {
  const parts: R2UploadedPart[] = [];
  let chunks: Uint8Array[] = [];
  let bufferedBytes = 0;
  const uploadBufferedPart = async () => {
    // Each part is sent after the one before it, since a part's number is the position it is completed in
    parts.push(await upload.uploadPart(parts.length + 1, Buffer.concat(chunks)));
    chunks = [];
    bufferedBytes = 0;
  };
  for await (const chunk of archive) {
    chunks.push(chunk);
    bufferedBytes += chunk.byteLength;
    if (bufferedBytes >= MIN_UPLOAD_PART_BYTES) await uploadBufferedPart();
  }
  // The last part is the one under the minimum. The closing record can fill a part exactly, which leaves nothing
  // Buffered, so the last part is sent only when bytes remain
  if (bufferedBytes > 0) await uploadBufferedPart();
  return parts;
};
