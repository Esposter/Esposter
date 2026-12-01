import type { ResourceInResource } from "@esposter/db-schema";

import { getBucket } from "#server/services/storage/getBucket";
import { getInvalidOperationError } from "#server/trpc/guards/getInvalidOperationError";
import {
  CONTENT_BASELINE_MISMATCH_ERROR_MESSAGE,
  MAX_RESOURCE_CONTENT_SIZE,
} from "#shared/services/resource/constants";
import { getContentBlobName, readJsonBlob } from "@esposter/db";
import { DatabaseEntityType, StorageBucket } from "@esposter/db-schema";
import { getResultAsync, getWindowLog, Operation } from "@esposter/shared";
import { getContentAddress } from "@esposter/shared-node/cache";
import { TRPCError } from "@trpc/server";
import { promisify } from "node:util";
import { constants, zstdDecompress } from "node:zlib";

const decompress = promisify(zstdDecompress);
// The document a delta save describes: the stored content, decoded, is the dictionary.
// So the baseline the client compressed against has to be exactly those bytes.
// The row's hash refuses a stale baseline before anything is read.
// The blob's own hash settles the one case the row cannot: a blob a failed transaction left behind it.
// The output is capped at the content limit, so a small frame that inflates past it stops there.
// A mismatch is CONFLICT, the one code here errorLink does not alert.
// The client retries it as a full save, and the owner has nothing to be told.
export const readResourceContentDelta = async (
  resource: ResourceInResource,
  baselineHash: string,
  delta: string,
): Promise<unknown> => {
  if (resource.contentHash !== baselineHash)
    throw new TRPCError({ code: "CONFLICT", message: CONTENT_BASELINE_MISMATCH_ERROR_MESSAGE });

  const bucket = getBucket(StorageBucket.ResourceAssets);
  const baseline = await readJsonBlob(bucket, getContentBlobName(resource.id));
  if (!baseline || getContentAddress(baseline) !== baselineHash)
    throw new TRPCError({ code: "CONFLICT", message: CONTENT_BASELINE_MISMATCH_ERROR_MESSAGE });

  const serializedContent = await getResultAsync(() =>
    decompress(Uint8Array.fromBase64(delta), {
      dictionary: baseline,
      maxOutputLength: MAX_RESOURCE_CONTENT_SIZE,
      params: { [constants.ZSTD_d_windowLogMax]: getWindowLog(baseline.byteLength, MAX_RESOURCE_CONTENT_SIZE) },
    }),
  ).match(
    (content) => content.toString(),
    () => {
      throw getInvalidOperationError(
        Operation.Update,
        DatabaseEntityType.Resource,
        `content delta is not a zstd frame of at most ${MAX_RESOURCE_CONTENT_SIZE} bytes against its baseline`,
      );
    },
  );
  /* oxlint-disable-next-line no-restricted-properties -- exception: the content schema owns date coercion, so free-text
     ISO strings survive */
  return JSON.parse(serializedContent);
};
