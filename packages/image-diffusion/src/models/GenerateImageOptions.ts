import type { ImageDiffusionSessions } from "#src/models/ImageDiffusionSessions";

export interface GenerateImageOptions {
  height: number;
  // Called after each denoising step with the steps done and the steps in all
  onProgress?: (step: number, steps: number) => void;
  // The prompt the image is drawn from, and the one it is steered away from when guidance applies
  negativePrompt: string;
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
