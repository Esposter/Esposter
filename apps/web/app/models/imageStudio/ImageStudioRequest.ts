import type { ImageStudioMethod } from "#src/models/imageStudio/ImageStudioMethod";
import type { ImageStudioSessionFiles } from "#src/models/imageStudio/ImageStudioSessionFiles";
import type { Picture } from "image-diffusion";

// What the page asks the worker to do: load the model's files, generate an image from a prompt, or cancel a generation
export type ImageStudioRequest =
  | { files: ImageStudioSessionFiles; id: number; method: typeof ImageStudioMethod.Load }
  | {
      guidanceScale: number;
      height: number;
      id: number;
      method: typeof ImageStudioMethod.Generate;
      negativePrompt: string;
      // The picture the image starts from, already drawn at the image's size, or none to draw it from the seed's noise
      picture?: Picture;
      prompt: string;
      seed: number;
      steps: number;
      width: number;
    }
  | { id: number; method: typeof ImageStudioMethod.Cancel };
