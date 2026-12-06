import { z } from "zod";

// A layer of the denoiser a LoRA may target, as the slot lister prints it: the module path and the widths of the input
// And output the layer maps
export interface ConvertedLoraSlot {
  inputDimension: number;
  outputDimension: number;
  slotName: string;
}

export const convertedLoraSlotSchema: z.ZodType<ConvertedLoraSlot> = z.object({
  inputDimension: z.number(),
  outputDimension: z.number(),
  slotName: z.string(),
});
