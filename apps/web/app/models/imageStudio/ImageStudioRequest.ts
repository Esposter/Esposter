import type { ImageStudioMethod } from "#src/models/imageStudio/ImageStudioMethod";
import type { ImageStudioSessionFiles } from "#src/models/imageStudio/ImageStudioSessionFiles";

// What the page asks the worker, each request under an id its responses carry back
export type ImageStudioRequest =
  | { files: ImageStudioSessionFiles; id: number; method: typeof ImageStudioMethod.Load }
  | {
      height: number;
      id: number;
      method: typeof ImageStudioMethod.Generate;
      prompt: string;
      seed: number;
      steps: number;
      width: number;
    };
