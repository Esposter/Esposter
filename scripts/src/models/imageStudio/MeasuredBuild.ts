import { z } from "zod";

// What the measuring step prints for one build: the largest relative difference of its denoiser calls, its text
// Encoder's embeddings and its decoder's image against the PyTorch reference
export interface MeasuredBuild {
  decoderMaxRelativeDifference: number;
  denoiserMaxRelativeDifference: number;
  textEncoderMaxRelativeDifference: number;
}

export const measuredBuildSchema: z.ZodType<MeasuredBuild> = z.object({
  decoderMaxRelativeDifference: z.number(),
  denoiserMaxRelativeDifference: z.number(),
  textEncoderMaxRelativeDifference: z.number(),
});
