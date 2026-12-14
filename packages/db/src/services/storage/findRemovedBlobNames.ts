import type { UndeletableR2Bucket } from "#src/models/storage/UndeletableR2Bucket";

import { MAX_CONCURRENT_BLOB_COPIES } from "@esposter/db-schema";
import { getResultAsync, settleAll } from "@esposter/shared";

// The names of a failed wave the bucket no longer holds. A delete that fails part way has removed some of its names,
// And those are the only ones it can vouch for. A head that fails counts its name as held, so the bytes stay charged
// Until a redelivery names it again rather than being given back on a guess
export const findRemovedBlobNames = async (bucket: UndeletableR2Bucket, blobNames: string[]): Promise<string[]> => {
  const heads = await settleAll(
    blobNames.map((blobName) => async () => ({
      blobName,
      isRemoved: await getResultAsync(() => bucket.head(blobName))
        .orTee(console.error)
        .match(
          (object) => object === null,
          () => false,
        ),
    })),
    MAX_CONCURRENT_BLOB_COPIES,
  );
  return heads.filter(({ isRemoved }) => isRemoved).map(({ blobName }) => blobName);
};
