import type { ImageStudioResponse } from "#src/models/imageStudio/ImageStudioResponse";

export const respond = (response: ImageStudioResponse): void => {
  // oxlint-disable-next-line unicorn/require-post-message-target-origin -- a Worker's postMessage takes no origin
  self.postMessage(response);
};
