import type { LoraMatrices } from "#src/models/LoraMatrices";

// A denoiser slot a LoRA fills, and the matrices it takes
export interface LoraSlotFill extends LoraMatrices {
  slotName: string;
}
