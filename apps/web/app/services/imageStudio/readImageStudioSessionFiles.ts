import type { ImageStudioFile } from "#src/models/imageStudio/ImageStudioFile";
import type { ImageStudioGraphFiles } from "#src/models/imageStudio/ImageStudioGraphFiles";
import type { ImageStudioSessionFiles } from "#src/models/imageStudio/ImageStudioSessionFiles";
import type { HostedAssetLock } from "hosted-assets";

import { getHostedAssetUrl } from "hosted-assets";

// The lock keys the converter names the model's files by: each graph is `<graph>.onnx`, the weight files it reads by
// Path start with that name and `_data`, and the tokenizer is `tokenizer.json`
const TOKENIZER_KEY = "tokenizer.json";

// The files the three sessions and the tokenizer are created from, or nothing while the lock does not name them all
export const readImageStudioSessionFiles = (
  origin: string,
  lock: HostedAssetLock,
): ImageStudioSessionFiles | undefined => {
  const toFile = (key: string): ImageStudioFile | undefined => {
    const object = lock.objects[key];
    return object && { path: key, url: getHostedAssetUrl(origin, object) };
  };
  const toGraph = (name: string): ImageStudioGraphFiles | undefined => {
    const graphKey = `${name}.onnx`;
    const graph = toFile(graphKey);
    if (graph === undefined) return undefined;

    const externalData = Object.keys(lock.objects)
      .filter((key) => key.startsWith(`${graphKey}_data`))
      .map((key) => toFile(key));
    return { externalData: externalData.filter((file) => file !== undefined), graph };
  };

  const decoder = toGraph("decoder");
  const denoiser = toGraph("denoiser");
  const textEncoder = toGraph("textEncoder");
  const tokenizer = toFile(TOKENIZER_KEY);
  if (decoder === undefined || denoiser === undefined || textEncoder === undefined || tokenizer === undefined)
    return undefined;

  return { decoder, denoiser, textEncoder, tokenizer };
};
