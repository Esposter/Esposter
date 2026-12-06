<script setup lang="ts">
import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { checkWebGpuSupport } from "#src/services/imageStudio/checkWebGpuSupport";
import { estimateDownloadMinutes } from "#src/services/imageStudio/estimateDownloadMinutes";
import { getImageStudioClient } from "#src/services/imageStudio/getImageStudioClient";
import { imageStudioLock } from "#src/services/imageStudio/imageStudioLock";
import { persistStorage } from "#src/services/imageStudio/persistStorage";
import { readFreeStorageBytes } from "#src/services/imageStudio/readFreeStorageBytes";
import { readImageStudioPlan } from "#src/services/imageStudio/readImageStudioPlan";
import { readImageStudioSessionFiles } from "#src/services/imageStudio/readImageStudioSessionFiles";
import { createErrorAlert } from "#src/services/trpc/createErrorAlert";
import { getResultAsync } from "@esposter/shared";
import { getHostedAssetPreloadSet, HostedAssetPreloadStatus, useHostedAssetsPreload } from "hosted-assets";

const origin = useRuntimeConfig().public.hostedAssets.baseUrl;
const preloadSet = getHostedAssetPreloadSet(origin, Object.values(imageStudioLock.objects));
const sessionFiles = readImageStudioSessionFiles(origin, imageStudioLock);
const totalBytes = preloadSet.files.reduce((total, { bytes }) => total + bytes, 0);
// Read on the client, since the browser's GPU is not there to read on the server
const isWebGpuSupported = ref<boolean>();
// Undefined until the plan is read, so a plan that cannot be read is never taken for a model with nothing to download
const pendingBytes = ref<number>();
const freeBytes = ref<number>();
const isConfirmOpen = ref(false);
let downloadController: AbortController | undefined;
// A browser that gives no storage estimate leaves its room unknown, which must not block a download, so the room
// Reads as unbounded
const roomBytes = computed(() => freeBytes.value ?? Number.POSITIVE_INFINITY);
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
      }, createErrorAlert);
  },
);

const refreshPlan = () =>
  getResultAsync(() => readImageStudioPlan(preloadSet)).match((plan) => {
    pendingBytes.value = plan.pendingBytes;
  }, createErrorAlert);

const download = async () => {
  isConfirmOpen.value = false;
  downloadController = new AbortController();
  // Side by side, since a browser that asks the reader before persisting must not hold the download behind its prompt
  await Promise.all([persistStorage(), preload(downloadController.signal)]);
  await refreshPlan();
};

const cancelDownload = () => {
  downloadController?.abort();
};
onUnmounted(cancelDownload);

const { add, isTruncated, loras, refusal, remove, setStrength } = useImageStudioLoras();
const {
  cancelGeneration,
  generate,
  generatedSize,
  generationError,
  generationProgress,
  isGenerating,
  previewUrl,
  saveImage,
} = useImageStudioGeneration(loras);

onMounted(async () => {
  isWebGpuSupported.value = await checkWebGpuSupport();
  if (!isWebGpuSupported.value) return;

  const [, storageBytes] = await Promise.all([refreshPlan(), readFreeStorageBytes()]);
  freeBytes.value = storageBytes;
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
        :is-truncated
        :loras
        :refusal
        @add="(files) => add(files)"
        @remove="(index) => remove(index)"
        @set-strength="(index, strength) => setStrength(index, strength)"
      />
      <ImageStudioDownloadProgress
        v-if="status === HostedAssetPreloadStatus.Downloading && pendingBytes"
        :pending-bytes
        :total-bytes
        :value="downloadProgress"
        @cancel="cancelDownload()"
      />
      <template v-if="pendingBytes !== undefined">
        <ImageStudioModelCard
          :is-downloading="status === HostedAssetPreloadStatus.Downloading || undefined"
          :is-unavailable="sessionFiles ? undefined : true"
          :pending-bytes
          @download="isConfirmOpen = true"
        />
        <ImageStudioDownloadConfirmDialog
          v-model="isConfirmOpen"
          :free-bytes="roomBytes"
          :minutes="estimateDownloadMinutes(pendingBytes)"
          :pending-bytes
          @confirm="download()"
        />
        <ImageStudioPromptForm
          :is-disabled="pendingBytes > 0 || isGenerating || !isModelLoaded || undefined"
          @generate="(settings) => generate(settings)"
        />
        <template v-if="isGenerating">
          <UiLoadingBar label="Generating the image" :value="generationProgress * 100" />
          <UiButton :variant="UiButtonVariant.Quiet" @click="cancelGeneration()">Cancel generation</UiButton>
        </template>
        <ImageStudioResult v-if="previewUrl" :preview-url :size="generatedSize" @save="saveImage()" />
      </template>
      <UiAlert v-if="generationError" status="error">{{ generationError }}</UiAlert>
      <UiAlert v-if="status === HostedAssetPreloadStatus.Failed" status="error">
        The download failed. Check the connection, then try again.
      </UiAlert>
    </template>
  </div>
</template>
