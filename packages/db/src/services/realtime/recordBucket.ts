import type { RecordedBlobs } from "#src/models/realtime/RecordedBlobs";
import type { R2Bucket, R2MultipartUpload } from "@cloudflare/workers-types";

import { recordCall } from "#src/services/realtime/recordCall";
import { recordUpload } from "#src/services/realtime/recordUpload";

export const recordBucket = (bucket: R2Bucket, name: string, getBlobs: () => RecordedBlobs | undefined): R2Bucket =>
  new Proxy(bucket, {
    get: (target, property) => {
      const value: unknown = Reflect.get(target, property, target);
      if (typeof value !== "function") return value;
      if (property === "createMultipartUpload")
        return async (...args: unknown[]) => {
          const upload: R2MultipartUpload = await Reflect.apply(value, target, args);
          const [key] = args;
          return typeof key === "string" ? recordUpload(upload, key, name, getBlobs) : upload;
        };
      return (...args: unknown[]) => {
        const blobs = getBlobs();
        if (blobs) recordCall(property, args, name, blobs);
        return Reflect.apply(value, target, args);
      };
    },
  });
