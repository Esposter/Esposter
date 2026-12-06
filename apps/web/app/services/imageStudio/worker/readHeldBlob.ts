import { InvalidOperationError, Operation } from "@esposter/shared";
import { HOSTED_ASSETS_CACHE_NAME } from "hosted-assets";

// A file the cache holds, read from it. A file it does not hold is an error, since nothing here may download one
export const readHeldBlob = async (url: string): Promise<Blob> => {
  const cache = await caches.open(HOSTED_ASSETS_CACHE_NAME);
  const held = await cache.match(url);
  if (held === undefined) throw new InvalidOperationError(Operation.Read, url, "is not held on this device");
  return held.blob();
};
