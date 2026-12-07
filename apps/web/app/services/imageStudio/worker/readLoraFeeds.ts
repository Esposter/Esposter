import type { ImageStudioAppliedLora } from "#src/models/imageStudio/ImageStudioAppliedLora";
import type { Tensor } from "onnxruntime-web/webgpu";

import { imageStudioLoraSlots } from "#src/services/imageStudio/imageStudioLoraSlots";
import { combineLoraSlots } from "#src/services/imageStudio/worker/combineLoraSlots";
import { createLoraFeeds } from "#src/services/imageStudio/worker/createLoraFeeds";
import { imageStudioWorkerState } from "#src/services/imageStudio/worker/imageStudioWorkerState";
import { releaseLoraFeeds } from "#src/services/imageStudio/worker/releaseLoraFeeds";
import { env } from "onnxruntime-web/webgpu";

// The denoiser's LoRA feeds, kept from the last generation while the same files are applied at the same strengths, so
// Neither the combination nor the upload is paid again. Read once the model is loaded, which is what makes the device
export const readLoraFeeds = async (
  loras: readonly ImageStudioAppliedLora[],
  signal: AbortSignal,
): Promise<Record<string, Tensor>> => {
  const key = JSON.stringify(loras.map(({ id, strength }) => [id, strength]));
  if (imageStudioWorkerState.loraFeeds?.key === key) return imageStudioWorkerState.loraFeeds.feeds;

  const fills = await combineLoraSlots(loras, signal);
  const device = await env.webgpu.device;
  releaseLoraFeeds();
  const loraFeeds = { ...createLoraFeeds(device, fills, imageStudioLoraSlots), key };
  imageStudioWorkerState.loraFeeds = loraFeeds;
  return loraFeeds.feeds;
};
