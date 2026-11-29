import type { SafetensorsTensor } from "#src/models/SafetensorsTensor";

import { safetensorsTensorInfoSchema } from "#src/models/SafetensorsTensorInfo";
import { readTensorValues } from "#src/safetensors/readTensorValues";
import { SafetensorsValues } from "#src/safetensors/SafetensorsValues";
import { InvalidOperationError, Operation } from "@esposter/shared";

// One tensor from its header entry, its byte range counted from `dataStart`, the first byte after the header
export const readSafetensorsTensor = (view: DataView, dataStart: number, entry: unknown): SafetensorsTensor => {
  const tensorInfoResult = safetensorsTensorInfoSchema.safeParse(entry);
  if (!tensorInfoResult.success)
    throw new InvalidOperationError(Operation.Read, readSafetensorsTensor.name, "a tensor's header entry is malformed");

  const [start, end] = tensorInfoResult.data.data_offsets;
  const count = tensorInfoResult.data.shape.reduce((product, dimension) => product * dimension, 1);
  if (dataStart + end > view.byteLength || end - start !== count * SafetensorsValues[tensorInfoResult.data.dtype].bytes)
    throw new InvalidOperationError(
      Operation.Read,
      readSafetensorsTensor.name,
      "a tensor's bytes do not match its shape",
    );

  return {
    data: readTensorValues(view, dataStart + start, count, tensorInfoResult.data.dtype),
    shape: tensorInfoResult.data.shape,
  };
};
