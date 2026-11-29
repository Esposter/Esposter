import type { InferenceSession } from "onnxruntime-web/webgpu";

import { Tensor } from "onnxruntime-web/webgpu";

// The session's outputs that are tensors, which is every output the three graphs return
export const toTensors = (outputs: InferenceSession.OnnxValueMapType): Record<string, Tensor> =>
  Object.fromEntries(Object.entries(outputs).filter((entry): entry is [string, Tensor] => entry[1] instanceof Tensor));
