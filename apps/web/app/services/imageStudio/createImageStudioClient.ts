import type { ImageStudioRequest } from "#src/models/imageStudio/ImageStudioRequest";
import type { ImageStudioResponse } from "#src/models/imageStudio/ImageStudioResponse";
import type { ImageStudioSessionFiles } from "#src/models/imageStudio/ImageStudioSessionFiles";
import type { GeneratedImage } from "image-diffusion";
import type { Except } from "type-fest";

import { ImageStudioMethod } from "#src/models/imageStudio/ImageStudioMethod";
import { ImageStudioResponseType } from "#src/models/imageStudio/ImageStudioResponseType";
import { InvalidOperationError, Operation } from "@esposter/shared";

type GenerateRequest = Extract<ImageStudioRequest, { method: typeof ImageStudioMethod.Generate }>;
type GenerateSettings = Except<GenerateRequest, "id" | "method">;

// The page side of the image studio worker. Each request takes an id, and the responses carrying that id reach its
// Caller: progress reports while it runs, then the one response that settles it
export const createImageStudioClient = (worker: Pick<Worker, "addEventListener" | "postMessage">) => {
  const listeners = new Map<number, (response: ImageStudioResponse) => void>();
  let lastId = 0;
  // The id of the last request sent, which is the generation a cancel stops while one runs
  let lastRequestId: number | undefined;

  worker.addEventListener("message", (event: MessageEvent<ImageStudioResponse>) => {
    listeners.get(event.data.id)?.(event.data);
  });

  const postRequest = (request: ImageStudioRequest): void => {
    // oxlint-disable-next-line unicorn/require-post-message-target-origin -- a Worker's postMessage takes no origin
    worker.postMessage(request);
  };

  const send = (
    message: (id: number) => ImageStudioRequest,
    onProgress?: (step: number, steps: number) => void,
  ): Promise<ImageStudioResponse> => {
    lastId += 1;
    const id = lastId;
    lastRequestId = id;
    const { promise, resolve } = Promise.withResolvers<ImageStudioResponse>();
    listeners.set(id, (response) => {
      if (response.type === ImageStudioResponseType.Progress) onProgress?.(response.step, response.steps);
      else {
        listeners.delete(id);
        resolve(response);
      }
    });
    postRequest(message(id));
    return promise;
  };

  // Settles once the worker holds the model's sessions, or fails with the message it could not load them with
  const load = async (files: ImageStudioSessionFiles): Promise<void> => {
    const response = await send((id) => ({ files, id, method: ImageStudioMethod.Load }));
    if (response.type === ImageStudioResponseType.Error)
      throw new InvalidOperationError(Operation.Create, load.name, response.errorMessage);
  };

  // The image a generation makes, or undefined where the reader cancelled it before its image was made
  const generate = async (
    settings: GenerateSettings,
    onProgress: (step: number, steps: number) => void,
  ): Promise<GeneratedImage | undefined> => {
    const response = await send((id) => ({ ...settings, id, method: ImageStudioMethod.Generate }), onProgress);
    if (response.type === ImageStudioResponseType.Error)
      throw new InvalidOperationError(Operation.Create, generate.name, response.errorMessage);
    return response.type === ImageStudioResponseType.Image ? response.image : undefined;
  };

  // Stops the generation the last request named. The worker answers it with a cancelled response, which settles it
  const cancel = (): void => {
    if (lastRequestId !== undefined) postRequest({ id: lastRequestId, method: ImageStudioMethod.Cancel });
  };

  return { cancel, generate, load };
};
