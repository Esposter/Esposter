import type { ImageStudioSessionFiles } from "#src/models/imageStudio/ImageStudioSessionFiles";
import type { HostedAssetLock } from "hosted-assets";

import { ORT_WASM_PART_KEYS, Z_IMAGE_TURBO_FOLDER } from "#src/services/imageStudio/constants";
import { toImageStudioFile } from "#src/services/imageStudio/toImageStudioFile";
import { toImageStudioGraph } from "#src/services/imageStudio/toImageStudioGraph";

const TOKENIZER_KEY = `${Z_IMAGE_TURBO_FOLDER}tokenizer.json`;
// The files the three sessions, the tokenizer and the runtime's wasm are created from, or nothing while the lock does
// Not name them all
export const readImageStudioSessionFiles = (
  origin: string,
  lock: HostedAssetLock,
): ImageStudioSessionFiles | undefined => {
  const decoder = toImageStudioGraph(origin, lock, "decoder");
  const denoiser = toImageStudioGraph(origin, lock, "denoiser");
  const textEncoder = toImageStudioGraph(origin, lock, "text_encoder");
  const tokenizer = toImageStudioFile(origin, lock, TOKENIZER_KEY);
  const wasmParts = ORT_WASM_PART_KEYS.flatMap((key) => toImageStudioFile(origin, lock, key) ?? []);
  if (
    decoder === undefined ||
    denoiser === undefined ||
    textEncoder === undefined ||
    tokenizer === undefined ||
    wasmParts.length !== ORT_WASM_PART_KEYS.length
  )
    return undefined;

  return { decoder, denoiser, textEncoder, tokenizer, wasmParts };
};
