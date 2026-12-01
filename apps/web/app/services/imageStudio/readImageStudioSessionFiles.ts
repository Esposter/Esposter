import type { ImageStudioSessionFiles } from "#src/models/imageStudio/ImageStudioSessionFiles";
import type { HostedAssetLock } from "hosted-assets";

import { toImageStudioFile } from "#src/services/imageStudio/toImageStudioFile";
import { toImageStudioGraph } from "#src/services/imageStudio/toImageStudioGraph";

const TOKENIZER_KEY = "tokenizer.json";
// The files the three sessions and the tokenizer are created from, or nothing while the lock does not name them all
export const readImageStudioSessionFiles = (
  origin: string,
  lock: HostedAssetLock,
): ImageStudioSessionFiles | undefined => {
  const decoder = toImageStudioGraph(origin, lock, "decoder");
  const denoiser = toImageStudioGraph(origin, lock, "denoiser");
  const textEncoder = toImageStudioGraph(origin, lock, "textEncoder");
  const tokenizer = toImageStudioFile(origin, lock, TOKENIZER_KEY);
  if (decoder === undefined || denoiser === undefined || textEncoder === undefined || tokenizer === undefined)
    return undefined;

  return { decoder, denoiser, textEncoder, tokenizer };
};
