import { imageStudioWorkerState } from "#src/services/imageStudio/worker/imageStudioWorkerState";

export const releaseLoadedModel = async (): Promise<void> => {
  const model = imageStudioWorkerState.loadedModel;
  imageStudioWorkerState.loadedModel = undefined;
  await model?.release();
};
