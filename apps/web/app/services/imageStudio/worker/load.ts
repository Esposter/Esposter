import type { ImageStudioLoadRequest } from "#src/models/imageStudio/ImageStudioLoadRequest";

import { ImageStudioResponseType } from "#src/models/imageStudio/ImageStudioResponseType";
import { imageStudioWorkerState } from "#src/services/imageStudio/worker/imageStudioWorkerState";
import { readLoadedModel } from "#src/services/imageStudio/worker/readLoadedModel";
import { releaseLoadedModel } from "#src/services/imageStudio/worker/releaseLoadedModel";
import { respond } from "#src/services/imageStudio/worker/respond";
import { getResultAsync } from "@esposter/shared";

export const load = async ({ files, id }: ImageStudioLoadRequest): Promise<void> => {
  await getResultAsync(async () => {
    // A page opened again names the files already loaded, whose sessions are kept rather than made over
    if (JSON.stringify(imageStudioWorkerState.loadedFiles) !== JSON.stringify(files)) await releaseLoadedModel();
    imageStudioWorkerState.loadedFiles = files;
    await readLoadedModel((step, steps) => {
      respond({ id, step, steps, type: ImageStudioResponseType.Progress });
    });
  }).match(
    () => {
      respond({ id, type: ImageStudioResponseType.Loaded });
    },
    ({ message }) => {
      respond({ errorMessage: message, id, type: ImageStudioResponseType.Error });
    },
  );
};
