import type { ImageStudioGenerateRequest } from "#src/models/imageStudio/ImageStudioGenerateRequest";

import { ImageStudioResponseType } from "#src/models/imageStudio/ImageStudioResponseType";
import {
  GPU_STOPPED_MESSAGE,
  NEGATIVE_PROMPT_TOO_LONG_MESSAGE,
  PROMPT_TOO_LONG_MESSAGE,
} from "#src/services/imageStudio/constants";
import { toPicturePixels } from "#src/services/imageStudio/toPicturePixels";
import { imageStudioWorkerState } from "#src/services/imageStudio/worker/imageStudioWorkerState";
import { readLoadedModel } from "#src/services/imageStudio/worker/readLoadedModel";
import { releaseLoadedModel } from "#src/services/imageStudio/worker/releaseLoadedModel";
import { respond } from "#src/services/imageStudio/worker/respond";
import { getResultAsync, noop } from "@esposter/shared";
import { generateImage, PromptTooLongError } from "image-diffusion";

export const generate = async (
  { guidanceScale, height, id, negativePrompt, picture, prompt, seed, steps, width }: ImageStudioGenerateRequest,
  controller: AbortController,
): Promise<void> => {
  await getResultAsync(async () => {
    // Cancelled while it waited its turn
    controller.signal.throwIfAborted();
    const model = await readLoadedModel();
    // The picture is drawn here, after the generation is registered, so a cancel reaches it while it is being read.
    // Drawn on the page, a cancel during that read named the previous generation and was lost
    const startingPicture =
      picture === undefined
        ? undefined
        : { pixels: await toPicturePixels(picture.file, width), strength: picture.strength };
    return getResultAsync(() =>
      generateImage({
        guidanceScale,
        height,
        negativePrompt,
        onProgress: (step, totalSteps) => {
          respond({ id, step, steps: totalSteps, type: ImageStudioResponseType.Progress });
        },
        picture: startingPicture,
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
        // A prompt the encoder cannot read is refused before any model runs, so the model stays and the GPU
        // Is not blamed
        if (error instanceof PromptTooLongError) {
          respond({
            errorMessage: error.isNegative ? NEGATIVE_PROMPT_TOO_LONG_MESSAGE : PROMPT_TOO_LONG_MESSAGE,
            id,
            type: ImageStudioResponseType.Error,
          });
          return undefined;
        }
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
