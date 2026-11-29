// A LoRA's change to one layer at a scale: its matrices, and the scale its alpha and the user's strength give
export interface LoraChange {
  down: Float32Array;
  inputDimension: number;
  outputDimension: number;
  rank: number;
  scale: number;
  up: Float32Array;
}
