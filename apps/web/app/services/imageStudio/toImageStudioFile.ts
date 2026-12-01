import type { ImageStudioFile } from "#src/models/imageStudio/ImageStudioFile";
import type { HostedAssetLock } from "hosted-assets";

import { IMAGE_STUDIO_SCOPE } from "#src/services/imageStudio/constants";
import { getHostedAssetFileKey, getHostedAssetUrl } from "hosted-assets";

// The image studio's file a key names. Its lock key is the scope and the file's key, so it is found by matching
// The file key the lock names under the scope
export const toImageStudioFile = (origin: string, lock: HostedAssetLock, key: string): ImageStudioFile | undefined => {
  const lockKey = Object.keys(lock.objects).find(
    (candidate) => getHostedAssetFileKey(IMAGE_STUDIO_SCOPE, candidate) === key,
  );
  const object = lockKey === undefined ? undefined : lock.objects[lockKey];
  return object && { path: key, url: getHostedAssetUrl(origin, object) };
};
