import type { ImageStudioGenerateRequest } from "#src/models/imageStudio/ImageStudioGenerateRequest";

import { ImageStudioResponseType } from "#src/models/imageStudio/ImageStudioResponseType";
import { imageStudioWorkerState } from "#src/services/imageStudio/worker/imageStudioWorkerState";
import { readLoadedModel } from "#src/services/imageStudio/worker/readLoadedModel";
import { readLoraFeeds } from "#src/services/imageStudio/worker/readLoraFeeds";
import { releaseLoadedModel } from "#src/services/imageStudio/worker/releaseLoadedModel";
import { respond } from "#src/services/imageStudio/worker/respond";
import { getResultAsync, InvalidOperationError, noop, Operation } from "@esposter/shared";
import { generateImage } from "image-diffusion";

export const generate = async ({
  height,
  id,
  loras,
  prompt,
  seed,
  steps,
  width,
}: ImageStudioGenerateRequest): Promise<void> => {
  const controller = new AbortController();
  imageStudioWorkerState.generations.set(id, controller);
  await getResultAsync(async () => {
    const model = await readLoadedModel();
    return getResultAsync(() =>
      generateImage({
        denoiserFeeds: readLoraFeeds(loras),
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
        throw new InvalidOperationError(
          Operation.Create,
          generate.name,
          "the GPU stopped the generation, so try a smaller size and generate again",
        );
      },
    );
  }).match(
    (image) => {
      respond({ id, image, type: ImageStudioResponseType.Image });
    },
    ({ message }) => {
      if (controller.signal.aborted) respond({ id, type: ImageStudioResponseType.Cancelled });
      else respond({ errorMessage: message, id, type: ImageStudioResponseType.Error });
    },
  );
  imageStudioWorkerState.generations.delete(id);
};
