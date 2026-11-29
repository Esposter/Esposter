import type { ImageStudioMethod } from "#src/models/imageStudio/ImageStudioMethod";
import type { ImageStudioRequest } from "#src/models/imageStudio/ImageStudioRequest";

export type ImageStudioQueuedRequest = Exclude<ImageStudioRequest, { method: typeof ImageStudioMethod.Cancel }>;
