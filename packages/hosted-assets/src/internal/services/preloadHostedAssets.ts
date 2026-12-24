import type { HostedAssetPreloadSet } from "#src/models/HostedAssetPreloadSet";

import { HostedAssetStorageError } from "#src/internal/models/HostedAssetStorageError";
import { downloadHostedAssetFiles } from "#src/internal/services/downloadHostedAssetFiles";
import { evictStaleHostedAssets } from "#src/internal/services/evictStaleHostedAssets";
import { HOSTED_ASSETS_CACHE_NAME } from "#src/services/constants";
import { listHeldHostedAssetUrls } from "#src/services/listHeldHostedAssetUrls";
import { planHostedAssetDownload } from "#src/services/planHostedAssetDownload";
import { getResultAsync, noop } from "@esposter/shared";

// The preload of a set's files into the shared cache: the files the cache lacks are fetched, and the bytes held are
// Reported as progress. Once the cache holds every file the set names, `onHeld` is called, and then the entries under
// The set's scope Prefixes that it does not name are evicted. A file that fails, or that the cache does not keep once
// The downloads end, stops the preload before `onHeld` and any eviction, so the cache keeps every entry it held. An
// Eviction that fails leaves a stale entry for a later preload to remove, so it is logged and does not fail a set that
// Is held. An aborted signal stops the preload before `onHeld` and any eviction, so the files it finished stay held and
// Nothing is evicted
export const preloadHostedAssets = (
  { files, scopePrefixes }: HostedAssetPreloadSet,
  onProgress: (progress: { loadedBytes: number; pendingBytes: number }) => void,
  onHeld: () => void,
  signal?: AbortSignal,
): ReturnType<typeof getResultAsync<void>> =>
  getResultAsync(async () => {
    signal?.throwIfAborted();
    const cache = await caches.open(HOSTED_ASSETS_CACHE_NAME);
    const heldUrls = await listHeldHostedAssetUrls(cache);
    const plan = planHostedAssetDownload(files, heldUrls);
    onProgress({ loadedBytes: 0, pendingBytes: plan.pendingBytes });
    signal?.throwIfAborted();
    if (plan.files.length > 0) {
      await downloadHostedAssetFiles(
        cache,
        plan.files,
        (loadedBytes) => {
          onProgress({ loadedBytes, pendingBytes: plan.pendingBytes });
        },
        signal,
      ).match(noop, (error) => {
        throw error;
      });
      // The browser may drop a file it accepted, so the cache is read back against the lock before the set is held. A
      // File it does not hold fails the preload with how many are missing, and a retry plans only those
      const heldAfterUrls = await listHeldHostedAssetUrls(cache);
      signal?.throwIfAborted();
      const { files: missingFiles } = planHostedAssetDownload(files, heldAfterUrls);
      if (missingFiles.length > 0)
        throw new HostedAssetStorageError(
          missingFiles.map(({ path }) => path).join(", "),
          `${missingFiles.length} of ${files.length} files are missing from the cache after the download`,
        );
    }
    onHeld();
    await getResultAsync(() =>
      evictStaleHostedAssets(cache, heldUrls, scopePrefixes, new Set(files.map(({ url }) => url))),
    ).match(noop, (error) => {
      console.error(error);
    });
  });
