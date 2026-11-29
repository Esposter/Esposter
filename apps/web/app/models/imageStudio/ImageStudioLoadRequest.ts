import type { ImageStudioMethod } from "#src/models/imageStudio/ImageStudioMethod";
import type { ImageStudioRequest } from "#src/models/imageStudio/ImageStudioRequest";

export type ImageStudioLoadRequest = Extract<ImageStudioRequest, { method: typeof ImageStudioMethod.Load }>;
