import type { ImageStudioResponseType } from "#src/models/imageStudio/ImageStudioResponseType";
import type { GeneratedImage } from "image-diffusion";

// What the worker posts back for a request id: a failure, a finished image, a step's progress or a loaded model
export type ImageStudioResponse =
  | { errorMessage: string; id: number; type: typeof ImageStudioResponseType.Error }
  | { id: number; image: GeneratedImage; type: typeof ImageStudioResponseType.Image }
  | { id: number; step: number; steps: number; type: typeof ImageStudioResponseType.Progress }
  | { id: number; type: typeof ImageStudioResponseType.Loaded };
