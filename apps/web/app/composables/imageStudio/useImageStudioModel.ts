import { ImageStudioStatus } from "#src/models/imageStudio/ImageStudioStatus";
import { checkWebGpuSupport } from "#src/services/imageStudio/checkWebGpuSupport";
import { getImageStudioClient } from "#src/services/imageStudio/getImageStudioClient";
import { imageStudioLock } from "#src/services/imageStudio/imageStudioLock";
import { persistStorage } from "#src/services/imageStudio/persistStorage";
import { readFreeStorageBytes } from "#src/services/imageStudio/readFreeStorageBytes";
import { readImageStudioPlan } from "#src/services/imageStudio/readImageStudioPlan";
import { readImageStudioSessionFiles } from "#src/services/imageStudio/readImageStudioSessionFiles";
import { createErrorAlert } from "#src/services/trpc/createErrorAlert";
import { IMAGE_STUDIO_ORIGIN } from "@esposter/db-schema";
import { getResultAsync, getSynchronizedFunction, noop } from "@esposter/shared";
import {
  evictUnnamedHostedAssets,
  getHostedAssetPreloadSet,
  HostedAssetPreloadStatus,
  useHostedAssetsPreload,
} from "hosted-assets";

// The model on this device: whether the device can run it, what of it is still to download, and whether the worker
// Holds it. Its status is the one value the page shows
export const useImageStudioModel = () => {
  // The model is one copy in a Hugging Face repository for every environment, not the environment's hosted bucket
  const preloadSet = getHostedAssetPreloadSet(IMAGE_STUDIO_ORIGIN, Object.values(imageStudioLock.objects));
  const sessionFiles = readImageStudioSessionFiles(IMAGE_STUDIO_ORIGIN, imageStudioLock);
  const totalBytes = preloadSet.files.reduce((total, { bytes }) => total + bytes, 0);
  // Read on the client, since the browser's GPU is not there to read on the server
  const isWebGpuSupported = ref<boolean>();
  // Undefined until the plan is read, so a plan that cannot be read is never taken for a model with nothing to download
  const pendingBytes = ref<number>();
  // The files the cache lacks at the last read, so a storage failure says how many it could not keep
  const missingFileCount = ref(0);
  const freeBytes = ref<number>();
  // Whether the worker holds the model's sessions, which a prompt waits for
  const isModelLoaded = ref(false);
  // The share of the model on the graphics card, from nothing to all of it
  const loadProgress = ref(0);
  // The plan or the load failed, which the reader can try again
  const hasFailed = ref(false);
  let downloadController: AbortController | undefined;

  const fail = (error: Error) => {
    hasFailed.value = true;
    createErrorAlert(error);
  };
  // Once every file is held, the model is handed to the worker, which loads it from the cache rather than the network
  const {
    downloadProgress,
    isDownloading,
    isStorageFailed,
    preload,
    status: preloadStatus,
  } = useHostedAssetsPreload(
    () => Promise.resolve(preloadSet),
    getSynchronizedFunction(async () => {
      if (!sessionFiles) return;

      loadProgress.value = 0;
      await getResultAsync(() =>
        getImageStudioClient().load(sessionFiles, (step, steps) => {
          loadProgress.value = step / steps;
        }),
      ).match(() => {
        isModelLoaded.value = true;
      }, fail);
    }),
  );
  const refreshPlan = () =>
    getResultAsync(() => readImageStudioPlan(preloadSet)).match((plan) => {
      pendingBytes.value = plan.pendingBytes;
      missingFileCount.value = plan.files.length;
    }, fail);
  // A visit that holds every file loads the model from the cache, which fetches nothing. The plan is read again after
  // The preload, since the browser may drop a file it held and the preload then fails naming the files it lacks
  const start = async () => {
    hasFailed.value = false;
    await refreshPlan();
    if (pendingBytes.value === 0 && sessionFiles) {
      await preload();
      await refreshPlan();
    }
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
  // A download that failed is tried again as a download, and anything else is tried again by reading the plan
  const retry = () => (preloadStatus.value === HostedAssetPreloadStatus.Failed ? download() : start());
  // What stopped the model, in the words the page shows, or nothing while it has not
  const failure = computed(() => {
    if (hasFailed.value) return "The model could not be loaded on this device.";
    if (preloadStatus.value === HostedAssetPreloadStatus.Failed) {
      // A retry plans only the files the cache lacks, so the files already kept are not fetched again
      if (isStorageFailed.value)
        return `The model could not be saved to this browser's storage: ${missingFileCount.value} of ${preloadSet.files.length} files are missing. The browser may be out of space or having storage trouble. Trying again downloads only the missing files.`;

      return "The download failed. Check the connection, then try again.";
    }
    return "";
  });
  const status = computed(() => {
    if (isWebGpuSupported.value === undefined) return ImageStudioStatus.Checking;
    if (!isWebGpuSupported.value) return ImageStudioStatus.Unsupported;
    if (!sessionFiles) return ImageStudioStatus.Unavailable;
    if (failure.value) return ImageStudioStatus.Failed;
    if (pendingBytes.value === undefined) return ImageStudioStatus.Checking;
    if (pendingBytes.value > 0)
      return isDownloading.value ? ImageStudioStatus.Downloading : ImageStudioStatus.NeedsDownload;
    return isModelLoaded.value ? ImageStudioStatus.Ready : ImageStudioStatus.Loading;
  });

  onUnmounted(cancelDownload);
  onMounted(async () => {
    // Before the room is read, since the browser counts a model an earlier lock left in the cache against that room
    await getResultAsync(() => evictUnnamedHostedAssets(preloadSet)).match(noop, (error) => {
      console.error(error);
    });
    isWebGpuSupported.value = await checkWebGpuSupport();
    if (!isWebGpuSupported.value) return;

    const [storageBytes] = await Promise.all([readFreeStorageBytes(), start()]);
    freeBytes.value = storageBytes;
  });

  return {
    cancelDownload,
    download,
    downloadProgress,
    failure,
    freeBytes,
    loadProgress,
    pendingBytes,
    retry,
    status,
    totalBytes,
  };
};
