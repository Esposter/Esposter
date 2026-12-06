import type { ImageStudioLoadRequest } from "#src/models/imageStudio/ImageStudioLoadRequest";

import { ImageStudioResponseType } from "#src/models/imageStudio/ImageStudioResponseType";
import { imageStudioWorkerState } from "#src/services/imageStudio/worker/imageStudioWorkerState";
import { loadModel } from "#src/services/imageStudio/worker/loadModel";
import { releaseLoadedModel } from "#src/services/imageStudio/worker/releaseLoadedModel";
import { respond } from "#src/services/imageStudio/worker/respond";
import { getResultAsync } from "@esposter/shared";

export const load = async ({ files, id }: ImageStudioLoadRequest): Promise<void> => {
  await getResultAsync(async () => {
    await releaseLoadedModel();
    imageStudioWorkerState.loadedFiles = files;
    imageStudioWorkerState.loadedModel = await loadModel(files);
  }).match(
    () => {
      respond({ id, type: ImageStudioResponseType.Loaded });
    },
    ({ message }) => {
      respond({ errorMessage: message, id, type: ImageStudioResponseType.Error });
    },
  );
};
