import type { ImageStudioMethod } from "#src/models/imageStudio/ImageStudioMethod";
import type { ImageStudioPicture } from "#src/models/imageStudio/ImageStudioPicture";
import type { ImageStudioSessionFiles } from "#src/models/imageStudio/ImageStudioSessionFiles";

// What the page asks the worker to do: load the model's files, generate an image from a prompt, or cancel a generation
export type ImageStudioRequest =
  | { files: ImageStudioSessionFiles; id: number; method: typeof ImageStudioMethod.Load }
  | {
      guidanceScale: number;
      height: number;
      id: number;
      method: typeof ImageStudioMethod.Generate;
      negativePrompt: string;
      // The picture the image starts from, which the worker draws at the image's size. Without one, the seed's noise
      // Starts the image
      picture?: ImageStudioPicture;
      prompt: string;
      seed: number;
      steps: number;
      width: number;
    }
  | { id: number; method: typeof ImageStudioMethod.Cancel };
