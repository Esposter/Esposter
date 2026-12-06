import type { ImageStudioQueuedRequest } from "#src/models/imageStudio/ImageStudioQueuedRequest";

import { ImageStudioMethod } from "#src/models/imageStudio/ImageStudioMethod";
import { generate } from "#src/services/imageStudio/worker/generate";
import { imageStudioWorkerState } from "#src/services/imageStudio/worker/imageStudioWorkerState";
import { load } from "#src/services/imageStudio/worker/load";
import { getResultAsync, getSynchronizedFunction, noop } from "@esposter/shared";

// Loads and generations run one at a time, in the order they arrive: a load run beside a generation releases the
// Sessions it is running on, and two loads leave one model's sessions on the GPU with nothing holding them
export const handleRequest = getSynchronizedFunction(async (request: ImageStudioQueuedRequest) => {
  const controller = new AbortController();
  // Registered before it waits, so a cancel reaches a generation still in the queue
  if (request.method === ImageStudioMethod.Generate) imageStudioWorkerState.generations.set(request.id, controller);
  const previous = imageStudioWorkerState.queue;
  const { promise, resolve } = Promise.withResolvers<void>();
  imageStudioWorkerState.queue = promise;
  await previous;
  // The queue moves on whatever the request did, since each answers its own failure
  await getResultAsync(() =>
    request.method === ImageStudioMethod.Load ? load(request) : generate(request, controller),
  ).match(noop, console.error);
  resolve();
});
