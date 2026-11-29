// A LoRA's layer mapped to a slot: its down matrix, rank by input, and its up matrix, output by rank, as float32
export interface LoraLayer {
  alpha: number;
  down: Float32Array;
  inputDimension: number;
  outputDimension: number;
  rank: number;
  slotName: string;
  up: Float32Array;
}
