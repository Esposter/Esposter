import type { HostedAssetPreloadStatus } from "#src/models/HostedAssetPreloadStatus";
import type { ComputedRef, Ref } from "vue";

// What a product's preload composable hands its loading bar: the share of its bytes held, whether bytes are still being
// Fetched, whether a failure was the browser's storage refusing a file, the call that holds them, and where the preload
// Stands
export interface HostedAssetPreload {
  downloadProgress: ComputedRef<number>;
  isDownloading: ComputedRef<boolean>;
  isStorageFailed: Ref<boolean>;
  preload: (signal?: AbortSignal) => Promise<void>;
  status: Ref<HostedAssetPreloadStatus>;
}
