import type { ImageStudioAppliedLora } from "#src/models/imageStudio/ImageStudioAppliedLora";
import type { ImageStudioMethod } from "#src/models/imageStudio/ImageStudioMethod";
import type { ImageStudioSessionFiles } from "#src/models/imageStudio/ImageStudioSessionFiles";

// What the page asks the worker to do: load the model's files, generate an image from a prompt, or cancel a generation
export type ImageStudioRequest =
  | { files: ImageStudioSessionFiles; id: number; method: typeof ImageStudioMethod.Load }
  | {
      height: number;
      id: number;
      loras: ImageStudioAppliedLora[];
      method: typeof ImageStudioMethod.Generate;
      prompt: string;
      seed: number;
      steps: number;
      width: number;
    }
  | { id: number; method: typeof ImageStudioMethod.Cancel };
