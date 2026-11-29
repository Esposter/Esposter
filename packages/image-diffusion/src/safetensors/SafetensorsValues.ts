import type { SafetensorsValue } from "#src/models/SafetensorsValue";

import { SafetensorsDtype } from "#src/models/SafetensorsDtype";
import { decodeBfloat16 } from "#src/safetensors/decodeBfloat16";
import { decodeFloat16 } from "#src/safetensors/decodeFloat16";

// The value reader of each dtype the file may store its tensors in
export const SafetensorsValues: Record<SafetensorsDtype, SafetensorsValue> = {
  [SafetensorsDtype.Bfloat16]: { bytes: 2, read: (view, offset) => decodeBfloat16(view.getUint16(offset, true)) },
  [SafetensorsDtype.Float16]: { bytes: 2, read: (view, offset) => decodeFloat16(view.getUint16(offset, true)) },
  [SafetensorsDtype.Float32]: { bytes: 4, read: (view, offset) => view.getFloat32(offset, true) },
};
