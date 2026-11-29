import type { LoraLayer } from "image-diffusion";

// A LoRA the reader added: the layers it maps to the model's slots, the keys the model cannot take, and its strength
export interface ImageStudioLora {
  layers: LoraLayer[];
  name: string;
  skipped: string[];
  strength: number;
}
