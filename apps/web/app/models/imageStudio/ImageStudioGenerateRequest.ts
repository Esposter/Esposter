import type { ImageStudioMethod } from "#src/models/imageStudio/ImageStudioMethod";
import type { ImageStudioRequest } from "#src/models/imageStudio/ImageStudioRequest";

export type ImageStudioGenerateRequest = Extract<ImageStudioRequest, { method: typeof ImageStudioMethod.Generate }>;
