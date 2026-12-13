import type { UndeletableR2Bucket } from "@esposter/db";

import { DATA_EXPORT_CONTENT_TYPE } from "#src/services/user/constants";
import { uploadParts } from "#src/services/user/uploadParts";
import { getResultAsync, noop } from "@esposter/shared";

// Streams the archive into the object named for it.
// A failed part abandons the upload rather than leaving it for R2 to age out.
// So a truncated archive is never completed.
export const uploadArchive = async (
  bucket: UndeletableR2Bucket,
  blobName: string,
  archive: AsyncIterable<Uint8Array>,
): Promise<void> => {
  const upload = await bucket.createMultipartUpload(blobName, {
    httpMetadata: { contentType: DATA_EXPORT_CONTENT_TYPE },
  });
  const parts = await getResultAsync(() => uploadParts(upload, archive)).match(
    (uploadedParts) => uploadedParts,
    async (error) => {
      await getResultAsync(() => upload.abort()).match(noop, console.error);
      throw error;
    },
  );
  await upload.complete(parts);
};
