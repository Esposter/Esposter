import type { UndeletableR2Bucket } from "#src/models/storage/UndeletableR2Bucket";
import type { R2Bucket } from "@cloudflare/workers-types";

import { describe } from "vitest";

// A bucket that deletes the first blob and then throws to simulate a delete interrupted mid-wave
export const createFailingBucket = (bucket: R2Bucket, deleteError: Error): UndeletableR2Bucket =>
  new Proxy(bucket, {
    get: (target, property) => {
      if (property === "delete")
        return async (blobNamesToDelete: string[]) => {
          await target.delete(blobNamesToDelete.slice(0, 1));
          throw deleteError;
        };
      const value: unknown = Reflect.get(target, property, target);
      return typeof value === "function" ? value.bind(target) : value;
    },
  });

// Fixtures only: a suite here would run again in every file that imports it
describe.todo("createFailingBucket");
