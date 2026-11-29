import type { ImageStudioSession } from "#src/models/imageStudio/ImageStudioSession";

import { InferenceSession, Tensor } from "onnxruntime-web/webgpu";

// The session's outputs that are tensors, which is every output the three graphs return
const toTensors = (outputs: InferenceSession.OnnxValueMapType): Record<string, Tensor> =>
  Object.fromEntries(Object.entries(outputs).filter((entry): entry is [string, Tensor] => entry[1] instanceof Tensor));

// A graph created from its bytes on the WebGPU execution provider, with the weight files it reads by path
export const createImageStudioSession = async (
  graph: Uint8Array,
  externalData: { data: Blob; path: string }[],
): Promise<ImageStudioSession> => {
  const session = await InferenceSession.create(graph, { executionProviders: ["webgpu"], externalData });
  return { release: () => session.release(), run: async (feeds) => toTensors(await session.run(feeds)) };
};
