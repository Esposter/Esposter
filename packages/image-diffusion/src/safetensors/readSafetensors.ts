import type { SafetensorsTensor } from "#src/models/SafetensorsTensor";

import { SAFETENSORS_HEADER_LENGTH_BYTES, SAFETENSORS_MIN_VALUE_BYTES } from "#src/constants";
import { readSafetensorsHeader } from "#src/safetensors/readSafetensorsHeader";
import { readSafetensorsTensor } from "#src/safetensors/readSafetensorsTensor";
import { InvalidOperationError, Operation } from "@esposter/shared";

// The header entry that holds the file's metadata rather than a tensor
const METADATA_KEY = "__metadata__";
// Every tensor a safetensors file holds, by name, its values read as float32. A file with a tensor of a dtype outside
// SafetensorsDtype is refused, as is one whose tensors share more bytes than the file could hold apart, which would
// Decode a small file into more memory than the page has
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
  const valueLimit = (bytes.byteLength - dataStart) / SAFETENSORS_MIN_VALUE_BYTES;
  let valueCount = 0;
  const tensors = new Map<string, SafetensorsTensor>();
  for (const [name, entry] of Object.entries(header)) {
    if (name === METADATA_KEY) continue;

    const tensor = readSafetensorsTensor(view, dataStart, entry);
    valueCount += tensor.data.length;
    if (valueCount > valueLimit)
      throw new InvalidOperationError(Operation.Read, readSafetensors.name, "its tensors overlap one another");

    tensors.set(name, tensor);
  }
  return tensors;
};
