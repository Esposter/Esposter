import type { ImageStudioGenerateSettings } from "#src/models/imageStudio/ImageStudioGenerateSettings";

import { MimeType } from "#shared/models/file/MimeType";
import { MODEL_NAME, SAMPLER_NAME } from "#src/services/imageStudio/constants";
import { encodeImageStudioPng } from "#src/services/imageStudio/encodeImageStudioPng";
import { getImageStudioClient } from "#src/services/imageStudio/getImageStudioClient";
import { imageStudioLock } from "#src/services/imageStudio/imageStudioLock";
import { toPicturePixels } from "#src/services/imageStudio/toPicturePixels";
import { getSha256Hex } from "#src/services/shared/getSha256Hex";
import { useImageStudioPictureStore } from "#src/store/imageStudioPicture";
import { getResultAsync } from "@esposter/shared";

const cancelGeneration = () => {
  getImageStudioClient().cancel();
};
// The finished image is encoded once, with its settings written into it, so the preview and the saved file are one PNG
export const useImageStudioGeneration = () => {
  const isGenerating = ref(false);
  const generationProgress = ref(0);
  // The steps of the generation under way, which the canvas counts its progress against
  const generationSteps = ref(0);
  const generationError = ref("");
  const generatedPng = shallowRef<Blob>();
  const generatedSize = ref(0);
  // The seed the image on the canvas was made from, which the reuse button writes into the panel
  const generatedSeed = ref(0);
  // Revoked as the image changes and as the page leaves, an image that finishes after it left getting no URL at all
  const previewUrl = useObjectUrl(generatedPng);
  // A generation nothing can show or stop is stopped, rather than left running on the GPU
  onUnmounted(() => {
    if (isGenerating.value) cancelGeneration();
  });
  const exportFile = useExportFile();
  const pictureStore = useImageStudioPictureStore();

  const generate = async (settings: ImageStudioGenerateSettings) => {
    // Enter in the prompt submits the form while an image is still being made
    if (isGenerating.value) return;

    isGenerating.value = true;
    generationProgress.value = 0;
    generationSteps.value = settings.steps;
    generationError.value = "";
    // The picture, if one is chosen, is drawn at the image's size on this device, and only its pixels go to the worker
    const pictureFile = pictureStore.files[0];
    const image = await getResultAsync(async () =>
      getImageStudioClient().generate(
        {
          guidanceScale: settings.guidanceScale,
          height: settings.size,
          negativePrompt: settings.negativePrompt,
          prompt: settings.prompt,
          seed: settings.seed,
          steps: settings.steps,
          width: settings.size,
          ...(pictureFile === undefined
            ? {}
            : {
                picture: {
                  pixels: await toPicturePixels(pictureFile, settings.size),
                  strength: settings.pictureStrength,
                },
              }),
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
    // The settings are written into the saved file, so a reader can tell what made the image, down to the build of the
    // Model, which is the hash of the lock that names its files
    // A picture the image started from is recorded by its strength alone, since the picture itself is not kept
    const pictureParameters =
      pictureFile === undefined ? {} : { picture: `strength ${settings.pictureStrength.toFixed(2)}` };
    await getResultAsync(async () =>
      encodeImageStudioPng(image, {
        guidance: String(settings.guidanceScale),
        lockVersion: await getSha256Hex(new TextEncoder().encode(JSON.stringify(imageStudioLock))),
        model: MODEL_NAME,
        negativePrompt: settings.negativePrompt,
        prompt: settings.prompt,
        sampler: SAMPLER_NAME,
        seed: String(settings.seed),
        size: String(settings.size),
        steps: String(settings.steps),
        ...pictureParameters,
      }),
    ).match(
      (png) => {
        generatedPng.value = png;
        generatedSize.value = settings.size;
        generatedSeed.value = settings.seed;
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
    generatedSeed,
    generatedSize,
    generationError,
    generationProgress,
    generationSteps,
    isGenerating,
    previewUrl,
    saveImage,
  };
};
