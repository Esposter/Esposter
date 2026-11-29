<script setup lang="ts">
import { checkWebGpuSupport } from "#src/services/imageStudio/checkWebGpuSupport";
import { estimateDownloadMinutes } from "#src/services/imageStudio/estimateDownloadMinutes";
import { getImageStudioClient } from "#src/services/imageStudio/getImageStudioClient";
import { imageStudioLock } from "#src/services/imageStudio/imageStudioLock";
import { readFreeStorageBytes } from "#src/services/imageStudio/readFreeStorageBytes";
import { readImageStudioPlan } from "#src/services/imageStudio/readImageStudioPlan";
import { readImageStudioSessionFiles } from "#src/services/imageStudio/readImageStudioSessionFiles";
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

// Once every file is held, the model is handed to the worker, which loads it from the cache rather than the network
const { downloadProgress, preload, status } = useHostedAssetsPreload(
  async () => preloadSet,
  () => {
    if (sessionFiles) getResultAsync(() => getImageStudioClient().load(sessionFiles)).match(noop, console.error);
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
      </template>
      <UiAlert v-if="status === HostedAssetPreloadStatus.Failed" status="error">
        The download failed. Check the connection, then try again.
      </UiAlert>
    </template>
  </div>
</template>
