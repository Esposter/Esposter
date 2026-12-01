import type { HostedAssetDownloadFile } from "#src/models/HostedAssetDownloadFile";

import { HOSTED_ASSETS_DOWNLOAD_CONCURRENCY } from "#src/services/constants";
import { downloadHostedAssetFile } from "#src/services/downloadHostedAssetFile";
import { getResultAsync, InvalidOperationError, noop, Operation } from "@esposter/shared";

// The planned files are fetched a few at a time into the cache.
// The bytes loaded across all of them are reported as each chunk lands.
// A file that fails its attempts is listed by its path in the error, while the rest are still fetched.
// A retry therefore plans only what is missing. A signal aborted stops the files not yet started and the ones in flight
export const downloadHostedAssetFiles = (
  cache: Pick<Cache, "match" | "put">,
  files: readonly HostedAssetDownloadFile[],
  onProgress: (loadedBytes: number) => void,
  signal?: AbortSignal,
): ReturnType<typeof getResultAsync<void>> =>
  getResultAsync(async () => {
    const fileIterator = files.values();
    const failedPaths: string[] = [];
    let loadedBytes = 0;
    const reportDeltaBytes = (deltaBytes: number): void => {
      loadedBytes += deltaBytes;
      onProgress(loadedBytes);
    };
    const readFiles = async (): Promise<void> => {
      for (const file of fileIterator)
        // The workers share one iterator, and each fetches one file at a time.
        /* oxlint-disable-next-line sequential-loops/no-await-in-loop -- Bounded concurrency:
           HOSTED_ASSETS_DOWNLOAD_CONCURRENCY workers */
        await downloadHostedAssetFile(cache, file, reportDeltaBytes, signal).match(noop, () => {
          failedPaths.push(file.path);
        });
    };
    await Promise.all(Array.from({ length: HOSTED_ASSETS_DOWNLOAD_CONCURRENCY }, () => readFiles()));
    if (failedPaths.length > 0)
      throw new InvalidOperationError(Operation.Read, failedPaths.join(", "), "failed after its attempts");
  });
