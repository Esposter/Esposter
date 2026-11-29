import type { ImageDiffusionSessions } from "image-diffusion";

// The model as the worker holds it: its three sessions, which release together, and the tokenizer its prompts use
export interface ImageStudioLoadedModel {
  release: () => Promise<void>;
  sessions: ImageDiffusionSessions;
  tokenize: (prompt: string) => number[];
}
