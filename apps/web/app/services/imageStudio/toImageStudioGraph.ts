import type { ImageStudioGraphFiles } from "#src/models/imageStudio/ImageStudioGraphFiles";
import type { HostedAssetLock } from "hosted-assets";

import { IMAGE_STUDIO_SCOPE, Z_IMAGE_TURBO_FOLDER } from "#src/services/imageStudio/constants";
import { toImageStudioFile } from "#src/services/imageStudio/toImageStudioFile";
import { getHostedAssetFileKey } from "hosted-assets";

// The lock keys the converter names the model's files by: each graph is `<graph>.onnx`, and the weight shards it reads
// Are `<graph>-<index>.bin` beside it. A shard's path is its bare file name, which is what the graph refers to it by
export const toImageStudioGraph = (
  origin: string,
  lock: HostedAssetLock,
  name: string,
): ImageStudioGraphFiles | undefined => {
  const graph = toImageStudioFile(origin, lock, `${Z_IMAGE_TURBO_FOLDER}${name}.onnx`);
  if (graph === undefined) return undefined;

  const externalData = Object.keys(lock.objects)
    .map((lockKey) => getHostedAssetFileKey(IMAGE_STUDIO_SCOPE, lockKey))
    .filter((key) => key.startsWith(`${Z_IMAGE_TURBO_FOLDER}${name}-`))
    .flatMap((key) => {
      const file = toImageStudioFile(origin, lock, key);
      return file ? [{ path: key.slice(Z_IMAGE_TURBO_FOLDER.length), url: file.url }] : [];
    });
  return { externalData, graph };
};
