import type { ImageStudioSessionFiles } from "#src/models/imageStudio/ImageStudioSessionFiles";
import type { HostedAssetLock } from "hosted-assets";

import { IMAGE_STUDIO_SCOPE, Z_IMAGE_TURBO_FOLDER } from "#src/services/imageStudio/constants";
import { toImageStudioFile } from "#src/services/imageStudio/toImageStudioFile";
import { toImageStudioGraph } from "#src/services/imageStudio/toImageStudioGraph";
import { getHostedAssetFileKey } from "hosted-assets";

const TOKENIZER_KEY = `${Z_IMAGE_TURBO_FOLDER}tokenizer.json`;
// The runtime's wasm is published as parts named `<name>.part<n>.wasm`, which join in part order into the
// Installed file
const ORT_WASM_PART_REGEX = /\.part\d+\.wasm$/u;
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
  const wasmParts = Object.keys(lock.objects)
    .map((lockKey) => getHostedAssetFileKey(IMAGE_STUDIO_SCOPE, lockKey))
    .filter((key) => ORT_WASM_PART_REGEX.test(key))
    .toSorted((firstKey, secondKey) => firstKey.localeCompare(secondKey, "en", { numeric: true }))
    .flatMap((key) => toImageStudioFile(origin, lock, key) ?? []);
  if (
    decoder === undefined ||
    denoiser === undefined ||
    textEncoder === undefined ||
    tokenizer === undefined ||
    wasmParts.length === 0
  )
    return undefined;

  return { decoder, denoiser, textEncoder, tokenizer, wasmParts };
};
