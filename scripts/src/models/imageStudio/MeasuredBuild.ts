import { z } from "zod";

// What the measuring steps print for one build: the largest relative difference of its denoiser calls, its text
// Encoder's embeddings, its decoder's image, its encoder's latent and the round trip of a picture through both
export interface MeasuredBuild {
  decoderMaxRelativeDifference: number;
  denoiserMaxRelativeDifference: number;
  encoderMaxRelativeDifference: number;
  encoderRoundTripMaxRelativeDifference: number;
  textEncoderMaxRelativeDifference: number;
}

export const measuredBuildSchema: z.ZodType<MeasuredBuild> = z.object({
  decoderMaxRelativeDifference: z.number(),
  denoiserMaxRelativeDifference: z.number(),
  encoderMaxRelativeDifference: z.number(),
  encoderRoundTripMaxRelativeDifference: z.number(),
  textEncoderMaxRelativeDifference: z.number(),
});
