import type { ImageStudioFile } from "#src/models/imageStudio/ImageStudioFile";
import type { HostedAssetLock } from "hosted-assets";

import { IMAGE_STUDIO_SCOPE } from "#src/services/imageStudio/constants";
import { getHostedAssetScopePath, getHostedAssetUrl } from "hosted-assets";

// The image studio's file a key names. Its lock key is the scope's path followed by the file's key,
// So it is read directly
export const toImageStudioFile = (origin: string, lock: HostedAssetLock, key: string): ImageStudioFile | undefined => {
  const object = lock.objects[`${getHostedAssetScopePath(IMAGE_STUDIO_SCOPE)}${key}`];
  return object && { path: key, url: getHostedAssetUrl(origin, object) };
};
