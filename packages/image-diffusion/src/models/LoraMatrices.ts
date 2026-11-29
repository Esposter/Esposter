// A LoRA's down and up matrices at one slot's rank, the pair a slot's graph takes for a layer
export interface LoraMatrices {
  down: Float32Array;
  up: Float32Array;
}
