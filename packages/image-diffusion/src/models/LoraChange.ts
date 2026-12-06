import type { LoraLayer } from "#src/models/LoraLayer";

// A LoRA's change to one layer at a scale: its matrices, and the scale its alpha and the user's strength give
export interface LoraChange extends Pick<LoraLayer, "down" | "inputDimension" | "outputDimension" | "rank" | "up"> {
  scale: number;
}
