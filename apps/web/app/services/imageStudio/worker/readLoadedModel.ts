import type { ImageStudioLoadedModel } from "#src/models/imageStudio/ImageStudioLoadedModel";

import { imageStudioWorkerState } from "#src/services/imageStudio/worker/imageStudioWorkerState";
import { loadModel } from "#src/services/imageStudio/worker/loadModel";
import { InvalidOperationError, Operation } from "@esposter/shared";

// The loaded model, or one created again from the files the last load named when a device has taken the sessions
export const readLoadedModel = async (
  onProgress?: (step: number, steps: number) => void,
): Promise<ImageStudioLoadedModel> => {
  if (imageStudioWorkerState.loadedModel === undefined) {
    if (imageStudioWorkerState.loadedFiles === undefined)
      throw new InvalidOperationError(Operation.Read, "image studio model", "is not loaded");

    imageStudioWorkerState.loadedModel = await loadModel(imageStudioWorkerState.loadedFiles, onProgress);
  }
  return imageStudioWorkerState.loadedModel;
};
