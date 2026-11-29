import type { LoraMatrices } from "#src/models/LoraMatrices";

// A denoiser slot's inputs: its down and up matrices, and the scale they are applied at
export interface LoraSlotFill extends LoraMatrices {
  scale: number;
  slotName: string;
}
