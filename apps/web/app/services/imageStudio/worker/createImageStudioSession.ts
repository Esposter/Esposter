import type { ImageStudioSession } from "#src/models/imageStudio/ImageStudioSession";

import { toTensors } from "#src/services/imageStudio/worker/toTensors";
import { InferenceSession } from "onnxruntime-web/webgpu";

// A graph created from its bytes on the WebGPU execution provider, with the weight files it reads by path
export const createImageStudioSession = async (
  graph: Uint8Array,
  externalData: { data: Blob; path: string }[],
): Promise<ImageStudioSession> => {
  const session = await InferenceSession.create(graph, { executionProviders: ["webgpu"], externalData });
  return { release: () => session.release(), run: async (feeds) => toTensors(await session.run(feeds)) };
};
