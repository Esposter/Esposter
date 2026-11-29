import type { LoraLayer } from "#src/models/LoraLayer";

// A LoRA the user applies: its layers mapped to the model's slots, and the strength the user chose for it
export interface AppliedLora {
  layers: LoraLayer[];
  strength: number;
}
