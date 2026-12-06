import type { ImageStudioGraphFiles } from "#src/models/imageStudio/ImageStudioGraphFiles";
import type { ImageStudioSession } from "#src/models/imageStudio/ImageStudioSession";

import { createImageStudioSession } from "#src/services/imageStudio/worker/createImageStudioSession";
import { readHeldBlob } from "#src/services/imageStudio/worker/readHeldBlob";

// A graph is created from its own bytes, while its weight files are handed over as blobs, so the weights are read from
// The cache as the session takes them rather than copied into the worker's memory first
export const createSession = async ({ externalData, graph }: ImageStudioGraphFiles): Promise<ImageStudioSession> => {
  const graphBytes = new Uint8Array(await (await readHeldBlob(graph.url)).arrayBuffer());
  return createImageStudioSession(
    graphBytes,
    await Promise.all(externalData.map(async ({ path, url }) => ({ data: await readHeldBlob(url), path }))),
  );
};
