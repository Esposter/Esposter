import type { ImageStudioGenerateRequest } from "#src/models/imageStudio/ImageStudioGenerateRequest";
import type { ImageStudioRequest } from "#src/models/imageStudio/ImageStudioRequest";
import type { ImageStudioResponse } from "#src/models/imageStudio/ImageStudioResponse";
import type { ImageStudioSessionFiles } from "#src/models/imageStudio/ImageStudioSessionFiles";
import type { GeneratedImage } from "image-diffusion";
import type { Except } from "type-fest";

import { ImageStudioGenerationError } from "#src/models/imageStudio/ImageStudioGenerationError";
import { ImageStudioMethod } from "#src/models/imageStudio/ImageStudioMethod";
import { ImageStudioResponseType } from "#src/models/imageStudio/ImageStudioResponseType";
import { IMAGE_WORKER_STOPPED_MESSAGE } from "#src/services/imageStudio/constants";
import { InvalidOperationError, Operation } from "@esposter/shared";

// The page side of the image studio worker. Each request takes an id, and the responses carrying that id reach its
// Caller: progress reports while it runs, then the one response that settles it
export const createImageStudioClient = (worker: Pick<Worker, "addEventListener" | "postMessage">) => {
  const idListenerMap = new Map<number, (response: ImageStudioResponse) => void>();
  let lastId = 0;
  // The generation a cancel stops while one runs
  let generationId: number | undefined;
  let isStopped = false;

  worker.addEventListener("message", (event: MessageEvent<ImageStudioResponse>) => {
    idListenerMap.get(event.data.id)?.(event.data);
  });
  // A worker that fails to start or dies answers nothing, so every request waiting on it is answered here
  worker.addEventListener("error", () => {
    isStopped = true;
    for (const [id, listener] of idListenerMap)
      listener({ errorMessage: IMAGE_WORKER_STOPPED_MESSAGE, id, type: ImageStudioResponseType.Error });
  });

  const postRequest = (request: ImageStudioRequest): void => {
    worker.postMessage(request);
  };

  const send = (
    message: (id: number) => ImageStudioRequest,
    onProgress?: (step: number, steps: number) => void,
  ): Promise<ImageStudioResponse> => {
    lastId += 1;
    const id = lastId;
    if (isStopped)
      return Promise.resolve({ errorMessage: IMAGE_WORKER_STOPPED_MESSAGE, id, type: ImageStudioResponseType.Error });
    const { promise, resolve } = Promise.withResolvers<ImageStudioResponse>();
    idListenerMap.set(id, (response) => {
      if (response.type === ImageStudioResponseType.Progress) onProgress?.(response.step, response.steps);
      else {
        idListenerMap.delete(id);
        resolve(response);
      }
    });
    postRequest(message(id));
    return promise;
  };
  // Settles once the worker holds the model's sessions, or fails with the message it could not load them with
  const load = async (
    files: ImageStudioSessionFiles,
    onProgress?: (step: number, steps: number) => void,
  ): Promise<void> => {
    const response = await send((id) => ({ files, id, method: ImageStudioMethod.Load }), onProgress);
    if (response.type === ImageStudioResponseType.Error)
      throw new InvalidOperationError(Operation.Create, load.name, response.errorMessage);
  };
  // The image a generation makes, or undefined where the reader cancelled it before its image was made
  const generate = async (
    settings: Except<ImageStudioGenerateRequest, "id" | "method">,
    onProgress: (step: number, steps: number) => void,
  ): Promise<GeneratedImage | undefined> => {
    const response = await send((id) => {
      generationId = id;
      return { ...settings, id, method: ImageStudioMethod.Generate };
    }, onProgress);
    if (response.type === ImageStudioResponseType.Error) throw new ImageStudioGenerationError(response.errorMessage);
    return response.type === ImageStudioResponseType.Image ? response.image : undefined;
  };
  // Stops the last generation. The worker answers it with a cancelled response, which settles it
  const cancel = (): void => {
    if (generationId !== undefined) postRequest({ id: generationId, method: ImageStudioMethod.Cancel });
  };

  return { cancel, generate, load };
};
