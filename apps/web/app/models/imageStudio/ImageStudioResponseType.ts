export const ImageStudioResponseType = {
  Cancelled: "cancelled",
  Error: "error",
  Image: "image",
  Loaded: "loaded",
  Progress: "progress",
} as const;
export type ImageStudioResponseType = (typeof ImageStudioResponseType)[keyof typeof ImageStudioResponseType];
