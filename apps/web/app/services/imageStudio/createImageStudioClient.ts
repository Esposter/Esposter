import type { ImageStudioRequest } from "#src/models/imageStudio/ImageStudioRequest";
import type { ImageStudioResponse } from "#src/models/imageStudio/ImageStudioResponse";
import type { ImageStudioSessionFiles } from "#src/models/imageStudio/ImageStudioSessionFiles";

import { ImageStudioMethod } from "#src/models/imageStudio/ImageStudioMethod";
import { ImageStudioResponseType } from "#src/models/imageStudio/ImageStudioResponseType";
import { InvalidOperationError, Operation } from "@esposter/shared";

// The page side of the image studio worker: each request takes an id, and the response carrying that id settles it
export const createImageStudioClient = (worker: Pick<Worker, "addEventListener" | "postMessage">) => {
  const pendingResponses = new Map<number, (response: ImageStudioResponse) => void>();
  let lastId = 0;

  worker.addEventListener("message", (event: MessageEvent<ImageStudioResponse>) => {
    pendingResponses.get(event.data.id)?.(event.data);
  });

  const request = (message: (id: number) => ImageStudioRequest): Promise<ImageStudioResponse> => {
    lastId += 1;
    const id = lastId;
    const { promise, resolve } = Promise.withResolvers<ImageStudioResponse>();
    pendingResponses.set(id, (response) => {
      pendingResponses.delete(id);
      resolve(response);
    });
    // oxlint-disable-next-line unicorn/require-post-message-target-origin -- a Worker's postMessage takes no origin
    worker.postMessage(message(id));
    return promise;
  };

  // Settles once the worker has the model's sessions, or fails with the message it could not load them with
  const load = async (files: ImageStudioSessionFiles): Promise<void> => {
    const response = await request((id) => ({ files, id, method: ImageStudioMethod.Load }));
    if (response.type === ImageStudioResponseType.Error)
      throw new InvalidOperationError(Operation.Create, load.name, response.errorMessage);
  };

  return { load };
};
