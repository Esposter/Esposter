import type { ImageStudioGraphFiles } from "#src/models/imageStudio/ImageStudioGraphFiles";
import type { HostedAssetLock } from "hosted-assets";

import { toImageStudioFile } from "#src/services/imageStudio/toImageStudioFile";

// The lock keys the converter names the model's files by: each graph is `<graph>.onnx`, and the weight files it reads
// By path start with that name and `_data`
export const toImageStudioGraph = (
  origin: string,
  lock: HostedAssetLock,
  name: string,
): ImageStudioGraphFiles | undefined => {
  const graphKey = `${name}.onnx`;
  const graph = toImageStudioFile(origin, lock, graphKey);
  if (graph === undefined) return undefined;

  const externalData = Object.keys(lock.objects)
    .filter((key) => key.startsWith(`${graphKey}_data`))
    .map((key) => toImageStudioFile(origin, lock, key));
  return { externalData: externalData.filter((file) => file !== undefined), graph };
};
