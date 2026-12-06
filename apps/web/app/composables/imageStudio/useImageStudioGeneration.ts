import type { ImageStudioGenerateSettings } from "#src/models/imageStudio/ImageStudioGenerateSettings";
import type { ImageStudioLora } from "#src/models/imageStudio/ImageStudioLora";

import { MimeType } from "#shared/models/file/MimeType";
import { cancelGeneration } from "#src/services/imageStudio/cancelGeneration";
import { encodeImageStudioPng } from "#src/services/imageStudio/encodeImageStudioPng";
import { getImageStudioClient } from "#src/services/imageStudio/getImageStudioClient";
import { getResultAsync } from "@esposter/shared";

// The finished image is encoded once, with its settings written into it, so the preview and the saved file are one PNG
export const useImageStudioGeneration = (loras: ShallowRef<ImageStudioLora[]>) => {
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
    const loraSnapshot = loras.value;
    isGenerating.value = true;
    generationProgress.value = 0;
    generationError.value = "";
    const image = await getResultAsync(() =>
      getImageStudioClient().generate(
        {
          height: settings.size,
          loras: loraSnapshot.map(({ id, layers, strength }) => ({ id, layers, strength })),
          prompt: settings.prompt,
          seed: settings.seed,
          steps: settings.steps,
          width: settings.size,
        },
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
        height: String(settings.size),
        loras: loraSnapshot.map(({ name, strength }) => `${name} at ${strength}`).join(", "),
        model: "Z-Image Turbo",
        prompt: settings.prompt,
        seed: String(settings.seed),
        steps: String(settings.steps),
        width: String(settings.size),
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
