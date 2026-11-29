import type { Tensor } from "onnxruntime-common";

// The one call the pipeline makes of an ONNX Runtime session, which the consumer's own session satisfies
export interface DiffusionSession {
  run: (feeds: Record<string, Tensor>) => Promise<Record<string, Tensor>>;
}
