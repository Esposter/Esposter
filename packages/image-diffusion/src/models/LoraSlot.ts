// A layer of the denoiser a LoRA may target: its module path, and the widths of the input and output it maps
export interface LoraSlot {
  inputDimension: number;
  outputDimension: number;
  slotName: string;
}
