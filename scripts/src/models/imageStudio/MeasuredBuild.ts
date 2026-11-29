import { z } from "zod";

// What the measuring step prints for one build: the largest relative difference of its denoiser calls against the
// PyTorch reference, and the same for its text encoder's embeddings
export interface MeasuredBuild {
  denoiserMaxRelativeDifference: number;
  textEncoderMaxRelativeDifference: number;
}

export const measuredBuildSchema: z.ZodType<MeasuredBuild> = z.object({
  denoiserMaxRelativeDifference: z.number(),
  textEncoderMaxRelativeDifference: z.number(),
});
