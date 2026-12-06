import type { LoraKeyMapping } from "image-diffusion";

import { imageStudioLoraSlots } from "#src/services/imageStudio/imageStudioLoraSlots";
import { mapLoraKeys, readSafetensors } from "image-diffusion";

// The layers of a LoRA file the model's slots take, and the keys it leaves out. A file none of whose keys map is
// Refused, which mapLoraKeys reports by throwing. The file is read on the device and never sent anywhere
export const readLoraFile = async (file: File): Promise<LoraKeyMapping> => {
  const tensors = readSafetensors(new Uint8Array(await file.arrayBuffer()));
  return mapLoraKeys(tensors, imageStudioLoraSlots);
};
