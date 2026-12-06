import type { ImageStudioWorkerState } from "#src/models/imageStudio/ImageStudioWorkerState";

// The worker's one model and the generations running on it. An imported binding cannot be reassigned, so the services
// That share the state mutate this one object
export const imageStudioWorkerState: ImageStudioWorkerState = {
  generations: new Map(),
  loadedFiles: undefined,
  loadedModel: undefined,
  loraFeeds: undefined,
  queue: Promise.resolve(),
};
