import type { ImageStudioFile } from "#src/models/imageStudio/ImageStudioFile";
import type { HostedAssetLock } from "hosted-assets";

import { getHostedAssetUrl } from "hosted-assets";

export const toImageStudioFile = (origin: string, lock: HostedAssetLock, key: string): ImageStudioFile | undefined => {
  const object = lock.objects[key];
  return object && { path: key, url: getHostedAssetUrl(origin, object) };
};
