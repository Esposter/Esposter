import { imageStudioWorkerState } from "#src/services/imageStudio/worker/imageStudioWorkerState";

export const releaseLoraFeeds = (): void => {
  imageStudioWorkerState.loraFeeds?.release();
  imageStudioWorkerState.loraFeeds = undefined;
};
