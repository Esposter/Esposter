// A denoiser slot's inputs: its down and up matrices, and the scale they are applied at
export interface LoraSlotFill {
  down: Float32Array;
  scale: number;
  slotName: string;
  up: Float32Array;
}
