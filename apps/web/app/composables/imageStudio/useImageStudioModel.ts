import { checkWebGpuSupport } from "#src/services/imageStudio/checkWebGpuSupport";
import { getImageStudioClient } from "#src/services/imageStudio/getImageStudioClient";
import { imageStudioLock } from "#src/services/imageStudio/imageStudioLock";
import { persistStorage } from "#src/services/imageStudio/persistStorage";
import { readFreeStorageBytes } from "#src/services/imageStudio/readFreeStorageBytes";
import { readImageStudioPlan } from "#src/services/imageStudio/readImageStudioPlan";
import { readImageStudioSessionFiles } from "#src/services/imageStudio/readImageStudioSessionFiles";
import { createErrorAlert } from "#src/services/trpc/createErrorAlert";
import { getResultAsync, getSynchronizedFunction } from "@esposter/shared";
import { getHostedAssetPreloadSet, useHostedAssetsPreload } from "hosted-assets";

// The model on this device: whether the device can run it, what of it is still to download, and whether the worker
// Holds it
export const useImageStudioModel = () => {
  const origin = useRuntimeConfig().public.hostedAssets.baseUrl;
  const preloadSet = getHostedAssetPreloadSet(origin, Object.values(imageStudioLock.objects));
  const sessionFiles = readImageStudioSessionFiles(origin, imageStudioLock);
  const totalBytes = preloadSet.files.reduce((total, { bytes }) => total + bytes, 0);
  // Read on the client, since the browser's GPU is not there to read on the server
  const isWebGpuSupported = ref<boolean>();
  // Undefined until the plan is read, so a plan that cannot be read is never taken for a model with nothing to download
  const pendingBytes = ref<number>();
  const freeBytes = ref<number>();
  // A prompt waits for the worker to hold the model's sessions
  const isModelLoaded = ref(false);
  // The plan or the load failed, which the reader can try again
  const hasFailed = ref(false);
  let downloadController: AbortController | undefined;

  const fail = (error: Error) => {
    hasFailed.value = true;
    createErrorAlert(error);
  };
  // Once every file is held, the model is handed to the worker, which loads it from the cache rather than the network
  const { downloadProgress, isDownloading, preload, status } = useHostedAssetsPreload(
    () => Promise.resolve(preloadSet),
    getSynchronizedFunction(async () => {
      if (sessionFiles)
        await getResultAsync(() => getImageStudioClient().load(sessionFiles)).match(() => {
          isModelLoaded.value = true;
        }, fail);
    }),
  );
  const refreshPlan = () =>
    getResultAsync(() => readImageStudioPlan(preloadSet)).match((plan) => {
      pendingBytes.value = plan.pendingBytes;
    }, fail);
  // A visit that holds every file loads the model from the cache, which fetches nothing
  const start = async () => {
    hasFailed.value = false;
    await refreshPlan();
    if (pendingBytes.value === 0 && sessionFiles) await preload();
  };
  const download = async () => {
    downloadController = new AbortController();
    // Side by side, since a browser that asks the reader before persisting must not hold the download behind its prompt
    await Promise.all([persistStorage(), preload(downloadController.signal)]);
    await refreshPlan();
  };
  const cancelDownload = () => {
    downloadController?.abort();
  };

  onUnmounted(cancelDownload);
  onMounted(async () => {
    isWebGpuSupported.value = await checkWebGpuSupport();
    if (!isWebGpuSupported.value) return;

    const [storageBytes] = await Promise.all([readFreeStorageBytes(), start()]);
    freeBytes.value = storageBytes;
  });

  return {
    cancelDownload,
    download,
    downloadProgress,
    freeBytes,
    hasFailed,
    isDownloading,
    isModelLoaded,
    isUnavailable: !sessionFiles,
    isWebGpuSupported,
    pendingBytes,
    start,
    status,
    totalBytes,
  };
};
