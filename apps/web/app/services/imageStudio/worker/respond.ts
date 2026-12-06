import type { ImageStudioResponse } from "#src/models/imageStudio/ImageStudioResponse";

export const respond = (response: ImageStudioResponse): void => {
  self.postMessage(response);
};
