import type { ImageStudioAppliedLora } from "#src/models/imageStudio/ImageStudioAppliedLora";
import type { Tensor } from "onnxruntime-web/webgpu";

import { imageStudioLoraSlots } from "#src/services/imageStudio/imageStudioLoraSlots";
import { createLoraFeeds } from "#src/services/imageStudio/worker/createLoraFeeds";
import { imageStudioWorkerState } from "#src/services/imageStudio/worker/imageStudioWorkerState";
import { fillLoraSlots } from "image-diffusion";

// The denoiser's LoRA feeds, kept from the last generation while the same files are applied at the same strengths:
// Files whose ranks sum past a slot's take tens of seconds to combine, which every image would otherwise pay again
export const readLoraFeeds = (loras: readonly ImageStudioAppliedLora[]): Record<string, Tensor> => {
  const key = JSON.stringify(loras.map(({ id, strength }) => [id, strength]));
  if (imageStudioWorkerState.loraFeeds?.key !== key)
    imageStudioWorkerState.loraFeeds = { feeds: createLoraFeeds(fillLoraSlots(loras), imageStudioLoraSlots), key };
  return imageStudioWorkerState.loraFeeds.feeds;
};
