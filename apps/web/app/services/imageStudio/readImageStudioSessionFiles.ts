import type { ImageStudioFile } from "#src/models/imageStudio/ImageStudioFile";
import type { ImageStudioSessionFiles } from "#src/models/imageStudio/ImageStudioSessionFiles";
import type { HostedAssetLock } from "hosted-assets";

import { IMAGE_STUDIO_SCOPE, NETA_LUMINA_FOLDER } from "#src/services/imageStudio/constants";
import { toImageStudioFile } from "#src/services/imageStudio/toImageStudioFile";
import { toImageStudioGraph } from "#src/services/imageStudio/toImageStudioGraph";
import { getHostedAssetFileKey } from "hosted-assets";

const TOKENIZER_KEY = `${NETA_LUMINA_FOLDER}tokenizer.json.gz`;
// The runtime's wasm is published as parts named `<name>.part<n>of<total>.wasm`, where n counts from zero.
// The parts join in part order into the installed file, and the total in each name is how many parts there are.
// What refuses a lock that names only some of them is that total
const ORT_WASM_PART_REGEX = /\.part(?<index>\d+)of(?<total>\d+)\.wasm$/u;
// The runtime's parts in the order they join, or none unless the lock names every part the total in their names gives
const readOrtWasmParts = (origin: string, lock: HostedAssetLock, keys: readonly string[]): ImageStudioFile[] => {
  const parts = keys.flatMap((key) => {
    const groups = ORT_WASM_PART_REGEX.exec(key)?.groups;
    return groups ? [{ index: Number(groups.index), key, total: Number(groups.total) }] : [];
  });
  const total = parts[0]?.total;
  const isComplete =
    total !== undefined &&
    parts.length === total &&
    parts.every((part) => part.total === total && part.index < total) &&
    new Set(parts.map((part) => part.index)).size === total;
  if (!isComplete) return [];
  return parts
    .toSorted((firstPart, secondPart) => firstPart.index - secondPart.index)
    .flatMap(({ key }) => toImageStudioFile(origin, lock, key) ?? []);
};
// The files the three sessions, the tokenizer and the runtime's wasm are created from, or nothing while the lock does
// Not name them all
export const readImageStudioSessionFiles = (
  origin: string,
  lock: HostedAssetLock,
): ImageStudioSessionFiles | undefined => {
  const decoder = toImageStudioGraph(origin, lock, "decoder");
  const denoiser = toImageStudioGraph(origin, lock, "denoiser");
  const encoder = toImageStudioGraph(origin, lock, "encoder");
  const textEncoder = toImageStudioGraph(origin, lock, "text_encoder");
  const tokenizer = toImageStudioFile(origin, lock, TOKENIZER_KEY);
  const wasmParts = readOrtWasmParts(
    origin,
    lock,
    Object.keys(lock.objects).map((lockKey) => getHostedAssetFileKey(IMAGE_STUDIO_SCOPE, lockKey)),
  );
  if (
    decoder === undefined ||
    denoiser === undefined ||
    encoder === undefined ||
    textEncoder === undefined ||
    tokenizer === undefined ||
    wasmParts.length === 0
  )
    return undefined;

  return { decoder, denoiser, encoder, textEncoder, tokenizer, wasmParts };
};
