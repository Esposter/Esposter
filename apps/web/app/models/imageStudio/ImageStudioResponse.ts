import type { ImageStudioResponseType } from "#src/models/imageStudio/ImageStudioResponseType";
import type { GeneratedImage } from "image-diffusion";

// What the worker answers: each request's id is the id of the response it settles, with a step count while it
// Loads or generates
export type ImageStudioResponse =
  | { errorMessage: string; id: number; type: typeof ImageStudioResponseType.Error }
  | { id: number; image: GeneratedImage; type: typeof ImageStudioResponseType.Image }
  | { id: number; step: number; steps: number; type: typeof ImageStudioResponseType.Progress }
  | { id: number; type: typeof ImageStudioResponseType.Cancelled }
  | { id: number; type: typeof ImageStudioResponseType.Loaded };
