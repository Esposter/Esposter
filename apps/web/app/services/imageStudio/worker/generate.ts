import type { ImageStudioGenerateRequest } from "#src/models/imageStudio/ImageStudioGenerateRequest";

import { ImageStudioResponseType } from "#src/models/imageStudio/ImageStudioResponseType";
import { GPU_STOPPED_MESSAGE } from "#src/services/imageStudio/constants";
import { imageStudioWorkerState } from "#src/services/imageStudio/worker/imageStudioWorkerState";
import { readLoadedModel } from "#src/services/imageStudio/worker/readLoadedModel";
import { readLoraFeeds } from "#src/services/imageStudio/worker/readLoraFeeds";
import { releaseLoadedModel } from "#src/services/imageStudio/worker/releaseLoadedModel";
import { respond } from "#src/services/imageStudio/worker/respond";
import { getResultAsync, noop } from "@esposter/shared";
import { generateImage } from "image-diffusion";

export const generate = async (
  { height, id, loras, prompt, seed, steps, width }: ImageStudioGenerateRequest,
  controller: AbortController,
): Promise<void> => {
  await getResultAsync(async () => {
    // Cancelled while it waited its turn
    controller.signal.throwIfAborted();
    const model = await readLoadedModel();
    // Before the GPU's own failures are caught below, since a cancel or a stopped helper here is neither
    const denoiserFeeds = await readLoraFeeds(loras, controller.signal);
    return getResultAsync(() =>
      generateImage({
        denoiserFeeds,
        height,
        onProgress: (step, totalSteps) => {
          respond({ id, step, steps: totalSteps, type: ImageStudioResponseType.Progress });
        },
        prompt,
        seed,
        sessions: model.sessions,
        signal: controller.signal,
        steps,
        tokenize: model.tokenize,
        width,
      }),
    ).match(
      (image) => image,
      async (error) => {
        // A cancelled generation keeps the model, since the reader stopped it and the device did nothing wrong
        if (controller.signal.aborted) throw error;
        // A generation the GPU failed is the one a lost device or an allocation it refused leaves behind, so the
        // Sessions are dropped and the next generation creates them again
        // A release that fails here is logged rather than thrown, so the GPU message is the one the reader sees
        await getResultAsync(() => releaseLoadedModel()).match(noop, (releaseError) => {
          console.error("A model that failed to generate did not release", { error: releaseError });
        });
        // Said as the reader's next move, in plain words the page names its own error around
        respond({ errorMessage: GPU_STOPPED_MESSAGE, id, type: ImageStudioResponseType.Error });
        return undefined;
      },
    );
  }).match(
    (image) => {
      if (image) respond({ id, image, type: ImageStudioResponseType.Image });
    },
    ({ message }) => {
      if (controller.signal.aborted) respond({ id, type: ImageStudioResponseType.Cancelled });
      else respond({ errorMessage: message, id, type: ImageStudioResponseType.Error });
    },
  );
  imageStudioWorkerState.generations.delete(id);
};
