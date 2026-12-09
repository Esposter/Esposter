import type { HostedAssetPreload } from "#src/models/HostedAssetPreload";
import type { HostedAssetPreloadSet } from "#src/models/HostedAssetPreloadSet";

import { HostedAssetStorageError } from "#src/internal/models/HostedAssetStorageError";
import { preloadHostedAssets } from "#src/internal/services/preloadHostedAssets";
import { HostedAssetPreloadStatus } from "#src/models/HostedAssetPreloadStatus";
import { getResultAsync, noop } from "@esposter/shared";
import { computed, ref } from "vue";

// A product's preload behind its loading bar: its set is read, then each file is held in the browser's cache.
// Its `downloadProgress` is the share of the bytes held, whole once every file is held, and `isDownloading` says
// Whether any file is still being fetched. Nothing starts until `preload` is called.
// `onHeld` is called once every file is held. Each call plans again, so the files already held are not fetched twice.
// An aborted signal stops the fetching and leaves the set Idle. The files it finished stay held, and nothing reads as
// Failed. Only the newest call writes the status and the progress, so an older call that settles or is aborted after a
// Newer one began leaves them to the newer call
export const useHostedAssetsPreload = (
  readPreloadSet: () => Promise<HostedAssetPreloadSet>,
  onHeld: () => void,
): HostedAssetPreload => {
  const status = ref<HostedAssetPreloadStatus>(HostedAssetPreloadStatus.Idle);
  // Whether the failure that stopped the preload was a file the browser's storage would not keep
  const isStorageFailed = ref(false);
  const loadedBytes = ref(0);
  const pendingBytes = ref(0);
  const downloadProgress = computed(() => {
    if (status.value === HostedAssetPreloadStatus.Ready) return 1;
    return pendingBytes.value > 0 ? loadedBytes.value / pendingBytes.value : 0;
  });
  // Whether the planned files are still being fetched, which a set with nothing pending never is
  const isDownloading = computed(() => status.value === HostedAssetPreloadStatus.Downloading && pendingBytes.value > 0);
  let latestPreload: symbol | undefined;
  const preload = async (signal?: AbortSignal): Promise<void> => {
    const preloadCall = Symbol("preload");
    latestPreload = preloadCall;
    const checkIsLatestPreload = (): boolean => latestPreload === preloadCall;
    status.value = HostedAssetPreloadStatus.Downloading;
    isStorageFailed.value = false;
    loadedBytes.value = 0;
    pendingBytes.value = 0;
    await getResultAsync(readPreloadSet)
      .andThen((preloadSet) =>
        preloadHostedAssets(
          preloadSet,
          (progress) => {
            if (!checkIsLatestPreload()) return;
            loadedBytes.value = progress.loadedBytes;
            pendingBytes.value = progress.pendingBytes;
          },
          () => {
            if (checkIsLatestPreload()) status.value = HostedAssetPreloadStatus.Ready;
            onHeld();
          },
          signal,
        ),
      )
      .match(noop, (error) => {
        if (signal?.aborted) {
          if (checkIsLatestPreload()) status.value = HostedAssetPreloadStatus.Idle;
          return;
        }

        console.error(error);
        if (!checkIsLatestPreload()) return;

        status.value = HostedAssetPreloadStatus.Failed;
        isStorageFailed.value = error instanceof HostedAssetStorageError;
      });
  };
  return { downloadProgress, isDownloading, isStorageFailed, preload, status };
};
