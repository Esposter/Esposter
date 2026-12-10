import type { ImageDiffusionSessions } from "#src/models/ImageDiffusionSessions";
import type { Picture } from "#src/models/Picture";

export interface GenerateImageOptions {
  // The scale classifier-free guidance applies, where the image is steered from the negative prompt toward the prompt
  guidanceScale: number;
  height: number;
  // The prompt the image is drawn from, and the one it is steered away from when guidance applies
  negativePrompt: string;
  // Called after each denoising step with the steps done and the steps in all, which a picture's generation counts
  // From the step it starts on
  onProgress?: (step: number, steps: number) => void;
  // The picture the image starts from, at the image's size. Without one, the image is drawn from the seed's noise
  picture?: Picture | undefined;
  prompt: string;
  seed: number;
  sessions: ImageDiffusionSessions;
  // Aborting it stops the generation before its next step
  signal?: AbortSignal;
  steps: number;
  // The prompt's token ids, from the tokenizer the consumer brings alongside its text encoder
  tokenize: (prompt: string) => number[];
  width: number;
}
