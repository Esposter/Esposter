import type { LoraLayer } from "image-diffusion";

// A LoRA the reader added: its id in the list, the layers it maps to the model's slots, the keys the model cannot take,
// And its strength
export interface ImageStudioLora {
  id: string;
  layers: LoraLayer[];
  name: string;
  skipped: string[];
  strength: number;
}
