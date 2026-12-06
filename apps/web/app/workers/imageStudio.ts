import type { ImageStudioRequest } from "#src/models/imageStudio/ImageStudioRequest";

import { ImageStudioMethod } from "#src/models/imageStudio/ImageStudioMethod";
import { handleRequest } from "#src/services/imageStudio/worker/handleRequest";
import { imageStudioWorkerState } from "#src/services/imageStudio/worker/imageStudioWorkerState";

// A cancel is answered at once, not queued behind the generation it stops, so it stays out of the queue
self.addEventListener("message", (event: MessageEvent<ImageStudioRequest>) => {
  const request = event.data;
  if (request.method === ImageStudioMethod.Cancel) imageStudioWorkerState.generations.get(request.id)?.abort();
  else handleRequest(request);
});
