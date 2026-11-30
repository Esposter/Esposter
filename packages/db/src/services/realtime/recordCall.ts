import type { RecordedBlobs } from "#src/models/realtime/RecordedBlobs";

import { getBlobListTopic } from "#src/services/realtime/getBlobListTopic";
import { getDeletedKeys } from "#src/services/realtime/getDeletedKeys";
import { recordBlobWrite } from "#src/services/realtime/recordBlobWrite";
import { getBlobTopic } from "@esposter/db-schema";
import { checkIsRecord } from "@esposter/shared";

// Records the reads and writes of a bucket binding into the blobs the scope holds when the call runs, and nothing
// Outside one. A read names the key it reads or the directory a listing lies in, and a write publishes the topics of
// The key it changes
export const recordCall = (method: string | symbol, args: unknown[], bucket: string, blobs: RecordedBlobs) => {
  const [first] = args;
  if (method === "get" || method === "head") {
    if (typeof first === "string") blobs.reads.push(getBlobTopic(bucket, first));
  } else if (method === "list") {
    const prefix = checkIsRecord(first) && typeof first.prefix === "string" ? first.prefix : "";
    blobs.reads.push(getBlobListTopic(bucket, prefix));
  } else if (method === "put") {
    if (typeof first === "string") recordBlobWrite(blobs, bucket, first);
  } else if (method === "delete") for (const key of getDeletedKeys(first)) recordBlobWrite(blobs, bucket, key);
};
