// The messages the image studio worker posts back: a failure, a finished image, a loaded model and a step's progress
export const ImageStudioResponseType = {
  Error: "error",
  Image: "image",
  Loaded: "loaded",
  Progress: "progress",
} as const;
export type ImageStudioResponseType = (typeof ImageStudioResponseType)[keyof typeof ImageStudioResponseType];
