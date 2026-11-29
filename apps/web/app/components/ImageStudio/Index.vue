<script setup lang="ts">
import type { ImageStudioLora } from "#src/models/imageStudio/ImageStudioLora";

import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { showSaveFilePicker } from "#src/services/file/showSaveFilePicker";
import { checkLoraCombinationTruncated } from "#src/services/imageStudio/checkLoraCombinationTruncated";
import { checkWebGpuSupport } from "#src/services/imageStudio/checkWebGpuSupport";
import { LORA_DEFAULT_STRENGTH } from "#src/services/imageStudio/constants";
import { encodeImageStudioPng } from "#src/services/imageStudio/encodeImageStudioPng";
import { estimateDownloadMinutes } from "#src/services/imageStudio/estimateDownloadMinutes";
import { getImageStudioClient } from "#src/services/imageStudio/getImageStudioClient";
import { imageStudioLock } from "#src/services/imageStudio/imageStudioLock";
import { readFreeStorageBytes } from "#src/services/imageStudio/readFreeStorageBytes";
import { readImageStudioPlan } from "#src/services/imageStudio/readImageStudioPlan";
import { readImageStudioSessionFiles } from "#src/services/imageStudio/readImageStudioSessionFiles";
import { readLoraFile } from "#src/services/imageStudio/readLoraFile";
import { getResultAsync, noop } from "@esposter/shared";
import { getHostedAssetPreloadSet, HostedAssetPreloadStatus, useHostedAssetsPreload } from "hosted-assets";

const origin = useRuntimeConfig().public.hostedAssets.baseUrl;
const preloadSet = getHostedAssetPreloadSet(origin, Object.values(imageStudioLock.objects));
const sessionFiles = readImageStudioSessionFiles(origin, imageStudioLock);
// Read on the client, since the browser's GPU is not there to read on the server
const isWebGpuSupported = ref<boolean>();
const isPlanRead = ref(false);
const pendingBytes = ref(0);
const freeBytes = ref<number>();
const isConfirmOpen = ref(false);
let downloadController: AbortController | undefined;
// A browser that gives no storage estimate leaves its room unknown, which must not block a download, so the room
// Reads as unbounded
const roomBytes = computed(() => freeBytes.value ?? Number.POSITIVE_INFINITY);
const minutes = computed(() => estimateDownloadMinutes(pendingBytes.value));

// A prompt waits for the worker to hold the model's sessions, since a generation started while they load would open a
// Second set on the GPU
const isModelLoaded = ref(false);
// Once every file is held, the model is handed to the worker, which loads it from the cache rather than the network
const { downloadProgress, preload, status } = useHostedAssetsPreload(
  async () => preloadSet,
  () => {
    if (sessionFiles)
      getResultAsync(() => getImageStudioClient().load(sessionFiles)).match(() => {
        isModelLoaded.value = true;
      }, console.error);
  },
);

const refreshPlan = () =>
  getResultAsync(() => readImageStudioPlan(preloadSet)).match((plan) => {
    pendingBytes.value = plan.pendingBytes;
    isPlanRead.value = true;
  }, console.error);

const download = async () => {
  isConfirmOpen.value = false;
  downloadController = new AbortController();
  await preload(downloadController.signal);
  await refreshPlan();
};

const cancelDownload = () => {
  downloadController?.abort();
};
onUnmounted(cancelDownload);

// The LoRAs are read on the device, each file in turn, so a file the model has no slot for is refused in its place
// The LoRAs are read on the device, each file in turn, so a file the model has no slot for is refused in its place
const loras = shallowRef<ImageStudioLora[]>([]);
const loraRefusal = ref("");
const isLoraTruncated = computed(() => checkLoraCombinationTruncated(loras.value));
const addLoras = async (files: File[]) => {
  const refusedNames: string[] = [];
  // The files are added in the order they were picked, so each waits for the one before it
  for (const file of files)
    // oxlint-disable-next-line no-await-in-loop -- Order is the contract: the LoRAs keep the order they were picked
    await getResultAsync(() => readLoraFile(file)).match(
      ({ layers, skipped }) => {
        loras.value = [...loras.value, { layers, name: file.name, skipped, strength: LORA_DEFAULT_STRENGTH }];
      },
      () => {
        refusedNames.push(file.name);
      },
    );
  loraRefusal.value = refusedNames.map((name) => `${name} was not made for this model, so it is refused.`).join(" ");
};

const setLoraStrength = (index: number, strength: number) => {
  loras.value = loras.value.map((lora, position) => (position === index ? { ...lora, strength } : lora));
};
const removeLora = (index: number) => {
  loras.value = loras.value.filter((_lora, position) => position !== index);
};

// The finished image is encoded once, with its settings written into it, so the preview and the saved file are one PNG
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

const generate = async (settings: { prompt: string; seed: number; size: number; steps: number }) => {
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

const cancelGeneration = () => {
  getImageStudioClient().cancel();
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

onMounted(async () => {
  isWebGpuSupported.value = await checkWebGpuSupport();
  if (!isWebGpuSupported.value) return;

  await refreshPlan();
  freeBytes.value = await readFreeStorageBytes();
  // A visit that holds every file loads the model from the cache, which fetches nothing
  if (pendingBytes.value === 0 && sessionFiles) await preload();
});
</script>

<template>
  <div p-3 flex flex-col gap-3 ui-body>
    <UiAlert v-if="isWebGpuSupported === false" status="warning">
      Image Studio needs WebGPU, which Chrome and Edge run. It makes each image on your own graphics card, so a browser
      without WebGPU cannot make one here.
    </UiAlert>
    <template v-else-if="isWebGpuSupported">
      <ImageStudioLoraPanel
        :is-truncated="isLoraTruncated"
        :loras
        :refusal="loraRefusal"
        @add="addLoras"
        @remove="removeLora"
        @strength="setLoraStrength"
      />
      <ImageStudioDownloadProgress
        v-if="status === HostedAssetPreloadStatus.Downloading"
        :value="downloadProgress"
        @cancel="cancelDownload"
      />
      <template v-else-if="isPlanRead">
        <ImageStudioModelCard
          :is-unavailable="!sessionFiles"
          :pending-bytes="pendingBytes"
          @download="isConfirmOpen = true"
        />
        <ImageStudioDownloadConfirmDialog
          v-model="isConfirmOpen"
          :free-bytes="roomBytes"
          :minutes
          :pending-bytes="pendingBytes"
          @confirm="download"
        />
        <ImageStudioPromptForm :is-disabled="pendingBytes > 0 || isGenerating || !isModelLoaded" @generate="generate" />
        <template v-if="isGenerating">
          <UiLoadingBar label="Generating the image" :value="generationProgress * 100" />
          <UiButton :variant="UiButtonVariant.Quiet" @click="cancelGeneration">Cancel generation</UiButton>
        </template>
        <ImageStudioResult v-if="previewUrl" :preview-url="previewUrl" :size="generatedSize" @save="saveImage" />
      </template>
      <UiAlert v-if="generationError" status="error">{{ generationError }}</UiAlert>
      <UiAlert v-if="status === HostedAssetPreloadStatus.Failed" status="error">
        The download failed. Check the connection, then try again.
      </UiAlert>
    </template>
  </div>
</template>
