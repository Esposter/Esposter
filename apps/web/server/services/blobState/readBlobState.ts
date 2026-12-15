import type { BlobStateRead } from "#server/models/blobState/BlobStateRead";
import type { UndeletableR2Bucket } from "@esposter/db";

import { decompressJsonBlob } from "@esposter/db";

export const readBlobState = async (bucket: UndeletableR2Bucket, blobName: string): Promise<BlobStateRead> => {
  const object = await bucket.get(blobName);
  if (!object) return {};
  const compressedJson = Buffer.from(await object.arrayBuffer());
  return { etag: object.etag, json: await decompressJsonBlob(compressedJson) };
};
