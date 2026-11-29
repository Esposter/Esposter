// What the prompt form asks the page to generate: the prompt, its seed, one side of a square image in pixels,
// And its step count
export interface ImageStudioGenerateSettings {
  prompt: string;
  seed: number;
  size: number;
  steps: number;
}
