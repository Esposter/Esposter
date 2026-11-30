import { getImageStudioClient } from "#src/services/imageStudio/getImageStudioClient";

export const cancelGeneration = () => {
  getImageStudioClient().cancel();
};
