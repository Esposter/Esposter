import type { GenshinSaveEnvelope } from "#server/models/genshin/GenshinSaveEnvelope";
import type { UndeletableR2Bucket } from "@esposter/db";

import { writeBlobState } from "#server/services/blobState/writeBlobState";
import { getGenshinSessionReplacedError } from "#server/services/genshin/getGenshinSessionReplacedError";
import { getSaveBlobName } from "@esposter/db-schema";
import { getResultAsync } from "@esposter/shared";
import { TRPCError } from "@trpc/server";

// Writes the envelope under the ETag read, through the shared blob-state write. A blob that changed under the read
// Means the lease was lost, to a save or a start from another session alike, so its CONFLICT is refused as a
// Replacement rather than retried
export const writeGenshinSaveEnvelope = (
  bucket: UndeletableR2Bucket,
  userId: string,
  envelope: GenshinSaveEnvelope,
  etag: string | undefined,
): Promise<string | undefined> =>
  getResultAsync(() => writeBlobState(bucket, getSaveBlobName(userId), JSON.stringify(envelope), etag)).match(
    (writtenEtag) => writtenEtag,
    (error) => {
      if (error instanceof TRPCError && error.code === "CONFLICT") throw getGenshinSessionReplacedError();
      throw error;
    },
  );
