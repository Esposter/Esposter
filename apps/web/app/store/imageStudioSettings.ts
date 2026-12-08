import { imageStudioSettingsFormSchema } from "#src/models/imageStudio/ImageStudioSettingsForm";
import { drawImageStudioSeed } from "#src/services/imageStudio/drawImageStudioSeed";

// The drawer's values, each at its schema default, held for the session so a visit back to the studio keeps them
export const useImageStudioSettingsStore = defineStore("imageStudioSettings", () => {
  const settings = ref(imageStudioSettingsFormSchema.parse({}));
  const randomizeSeed = () => {
    settings.value.seed = drawImageStudioSeed();
  };

  return { randomizeSeed, settings };
});
