import type { SafetensorsTensor } from "#src/models/SafetensorsTensor";

import { SAFETENSORS_HEADER_LENGTH_BYTES } from "#src/constants";
import { readSafetensorsHeader } from "#src/safetensors/readSafetensorsHeader";
import { readSafetensorsTensor } from "#src/safetensors/readSafetensorsTensor";
import { InvalidOperationError, Operation } from "@esposter/shared";

// The header entry that holds the file's metadata rather than a tensor
const METADATA_KEY = "__metadata__";

// Every tensor a safetensors file holds, by name, its values read as float32 whatever dtype the file stores them in
export const readSafetensors = (bytes: Uint8Array): Map<string, SafetensorsTensor> => {
  if (bytes.byteLength < SAFETENSORS_HEADER_LENGTH_BYTES)
    throw new InvalidOperationError(Operation.Read, readSafetensors.name, "shorter than its header length");

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const dataStart = SAFETENSORS_HEADER_LENGTH_BYTES + Number(view.getBigUint64(0, true));
  if (dataStart > bytes.byteLength)
    throw new InvalidOperationError(Operation.Read, readSafetensors.name, "its header runs past the end of the file");

  const header = readSafetensorsHeader(
    new TextDecoder().decode(bytes.subarray(SAFETENSORS_HEADER_LENGTH_BYTES, dataStart)),
  );
  return new Map(
    Object.entries(header)
      .filter(([name]) => name !== METADATA_KEY)
      .map(([name, entry]) => [name, readSafetensorsTensor(view, dataStart, entry)] as const),
  );
};
