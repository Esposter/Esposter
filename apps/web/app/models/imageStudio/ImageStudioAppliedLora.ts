import type { AppliedLora } from "image-diffusion";

// A LoRA as a generation applies it. Its id is the added file's, which tells the worker a combination it already made
export interface ImageStudioAppliedLora extends AppliedLora {
  id: string;
}
