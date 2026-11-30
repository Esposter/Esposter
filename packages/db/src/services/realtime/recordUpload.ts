import type { RecordedBlobs } from "#src/models/realtime/RecordedBlobs";
import type { R2MultipartUpload } from "@cloudflare/workers-types";

import { recordBlobWrite } from "#src/services/realtime/recordBlobWrite";

// A multipart upload writes its object when it completes, so the completion is recorded as the write of the key the
// Upload was created for, as a put is. Its other methods add parts to an object that does not exist yet, so they record
// Nothing
export const recordUpload = (
  upload: R2MultipartUpload,
  key: string,
  bucket: string,
  getBlobs: () => RecordedBlobs | undefined,
): R2MultipartUpload =>
  new Proxy(upload, {
    get: (target, property) => {
      const value: unknown = Reflect.get(target, property, target);
      if (typeof value !== "function") return value;
      return (...args: unknown[]) => {
        const blobs = getBlobs();
        if (property === "complete") recordBlobWrite(blobs, bucket, key);
        return Reflect.apply(value, target, args);
      };
    },
  });
