import type { UndeletableR2Bucket } from "@esposter/db";

// The instant the object was last written, which a touch restarts. A blob already gone has no instant, so the caller
// Treats it as outside the grace window, as a missing blob always has been
export const readBlobUploadedAt = async (bucket: UndeletableR2Bucket, blobName: string): Promise<Date | undefined> =>
  (await bucket.head(blobName))?.uploaded;
