import type { ImageStudioGenerateSettings } from "#src/models/imageStudio/ImageStudioGenerateSettings";

import { MimeType } from "#shared/models/file/MimeType";
import { cancelGeneration } from "#src/services/imageStudio/cancelGeneration";
import { GENERATION_STEP_COUNT, MODEL_NAME } from "#src/services/imageStudio/constants";
import { encodeImageStudioPng } from "#src/services/imageStudio/encodeImageStudioPng";
import { getImageStudioClient } from "#src/services/imageStudio/getImageStudioClient";
import { getResultAsync, takeOne } from "@esposter/shared";

// The finished image is encoded once, with its settings written into it, so the preview and the saved file are one PNG
export const useImageStudioGeneration = () => {
  const isGenerating = ref(false);
  const generationProgress = ref(0);
  const generationError = ref("");
  const generatedPng = shallowRef<Blob>();
  const generatedSize = ref(0);
  // Revoked as the image changes and as the page leaves, an image that finishes after it left getting no URL at all
  const previewUrl = useObjectUrl(generatedPng);
  // A generation nothing can show or stop is stopped, rather than left running on the GPU
  onUnmounted(() => {
    if (isGenerating.value) cancelGeneration();
  });
  const exportFile = useExportFile();

  const generate = async (settings: ImageStudioGenerateSettings) => {
    // Enter in the prompt submits the form while an image is still being made
    if (isGenerating.value) return;

    isGenerating.value = true;
    generationProgress.value = 0;
    generationError.value = "";
    // Each Create draws its own seed, so the same prompt twice makes two images
    const seed = takeOne(crypto.getRandomValues(new Uint32Array(1)), 0);
    const image = await getResultAsync(() =>
      getImageStudioClient().generate(
        { height: settings.size, prompt: settings.prompt, seed, steps: GENERATION_STEP_COUNT, width: settings.size },
        (step, steps) => {
          generationProgress.value = step / steps;
        },
      ),
    ).match(
      (generatedImage) => generatedImage,
      (error) => {
        generationError.value = error.message;
        return undefined;
      },
    );
    isGenerating.value = false;
    if (image === undefined) return;
    // The settings are written into the saved file, so a reader can tell what made the image
    await getResultAsync(() =>
      encodeImageStudioPng(image, {
        model: MODEL_NAME,
        prompt: settings.prompt,
        seed: String(seed),
        size: String(settings.size),
        steps: String(GENERATION_STEP_COUNT),
      }),
    ).match(
      (png) => {
        generatedPng.value = png;
        generatedSize.value = settings.size;
      },
      (error) => {
        generationError.value = error.message;
      },
    );
  };

  const saveImage = async () => {
    const png = generatedPng.value;
    if (png === undefined) return;

    await exportFile(() => Promise.resolve(png), "image-studio.png", MimeType.Png, ".png");
  };

  return {
    cancelGeneration,
    generate,
    generatedSize,
    generationError,
    generationProgress,
    isGenerating,
    previewUrl,
    saveImage,
  };
};
