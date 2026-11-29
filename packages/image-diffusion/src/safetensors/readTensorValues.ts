import type { SafetensorsDtype } from "#src/models/SafetensorsDtype";

import { SafetensorsValues } from "#src/safetensors/SafetensorsValues";

// The values of one tensor, `count` of them from `offset`, each read as float32 whatever dtype the file stores it in
export const readTensorValues = (
  view: DataView,
  offset: number,
  count: number,
  dtype: SafetensorsDtype,
): Float32Array => {
  const { bytes, read } = SafetensorsValues[dtype];
  const values = new Float32Array(count);
  for (let index = 0; index < count; index++) values[index] = read(view, offset + index * bytes);
  return values;
};
