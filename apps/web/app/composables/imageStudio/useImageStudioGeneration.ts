import type { ImageStudioGenerateSettings } from "#src/models/imageStudio/ImageStudioGenerateSettings";
import type { ImageStudioLora } from "#src/models/imageStudio/ImageStudioLora";

import { showSaveFilePicker } from "#src/services/file/showSaveFilePicker";
import { encodeImageStudioPng } from "#src/services/imageStudio/encodeImageStudioPng";
import { getImageStudioClient } from "#src/services/imageStudio/getImageStudioClient";
import { getResultAsync, noop } from "@esposter/shared";

const cancelGeneration = () => {
  getImageStudioClient().cancel();
};

// The finished image is encoded once, with its settings written into it, so the preview and the saved file are one PNG
export const useImageStudioGeneration = (loras: ShallowRef<ImageStudioLora[]>) => {
  const isGenerating = ref(false);
  const generationProgress = ref(0);
  const generationError = ref("");
  const generatedPng = shallowRef<Blob>();
  const generatedSize = ref(0);
  const previewUrl = ref("");
  const revokePreview = () => {
    if (previewUrl.value) URL.revokeObjectURL(previewUrl.value);
    previewUrl.value = "";
  };
  onUnmounted(revokePreview);

  const generate = async (settings: ImageStudioGenerateSettings) => {
    const loraSnapshot = loras.value;
    isGenerating.value = true;
    generationProgress.value = 0;
    generationError.value = "";
    const image = await getResultAsync(() =>
      getImageStudioClient().generate(
        {
          height: settings.size,
          loras: loraSnapshot.map(({ layers, strength }) => ({ layers, strength })),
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
    ).match((png) => {
      revokePreview();
      generatedPng.value = png;
      generatedSize.value = settings.size;
      previewUrl.value = URL.createObjectURL(png);
    }, console.error);
  };

  const saveImage = async () => {
    const png = generatedPng.value;
    if (png === undefined) return;

    await getResultAsync(async () => {
      const handle = await showSaveFilePicker({ suggestedName: "image-studio.png" });
      const writable = await handle.createWritable();
      await writable.write(png);
      await writable.close();
    }).match(noop, console.error);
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
