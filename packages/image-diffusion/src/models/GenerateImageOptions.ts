import type { ImageDiffusionSessions } from "#src/models/ImageDiffusionSessions";
import type { Tensor } from "onnxruntime-common";

export interface GenerateImageOptions {
  // Extra feeds every denoiser call receives, such as the LoRA slots
  denoiserFeeds: Record<string, Tensor>;
  height: number;
  // Called after each denoising step with the steps done and the steps in all
  onProgress?: (step: number, steps: number) => void;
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
