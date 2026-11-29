import type { Tensor } from "onnxruntime-common";

import { InvalidOperationError, Operation } from "@esposter/shared";

// A session's output read as float32 values, the one dtype the pipeline reads
export const readFloat32Tensor = (tensor: Tensor, name: string): Float32Array => {
  if (tensor.data instanceof Float32Array) return tensor.data;
  throw new InvalidOperationError(Operation.Read, readFloat32Tensor.name, `${name} is not a float32 tensor`);
};
