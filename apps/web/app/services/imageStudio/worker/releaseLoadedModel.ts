import { imageStudioWorkerState } from "#src/services/imageStudio/worker/imageStudioWorkerState";
import { releaseLoraFeeds } from "#src/services/imageStudio/worker/releaseLoraFeeds";

export const releaseLoadedModel = async (): Promise<void> => {
  const model = imageStudioWorkerState.loadedModel;
  imageStudioWorkerState.loadedModel = undefined;
  // The feeds live on the card the sessions ran on, which a lost device takes with it
  releaseLoraFeeds();
  await model?.release();
};
