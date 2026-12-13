import type { UserDataArchive } from "#src/models/user/UserDataArchive";
import type { UndeletableR2Bucket } from "@esposter/db";

import { InvalidOperationError, Operation } from "@esposter/shared";

// A blob's bytes stream into its entry as they are read, so an attachment is never held whole.
// A missing blob fails the read.
// That fails the export rather than leaving its entry out of an archive that reads as complete.
export const writeBlobEntry = async (
  archive: UserDataArchive,
  entryName: string,
  bucket: UndeletableR2Bucket,
  blobName: string,
): Promise<void> => {
  const blobObject = await bucket.get(blobName);
  if (!blobObject)
    throw new InvalidOperationError(Operation.Read, blobName, "is not in the bucket to stream into the archive");
  await archive.addEntry(entryName, blobObject.body);
};
