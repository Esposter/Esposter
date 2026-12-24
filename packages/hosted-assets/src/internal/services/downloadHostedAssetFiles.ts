import type { HostedAssetDownloadFile } from "#src/models/HostedAssetDownloadFile";

import { HostedAssetStorageError } from "#src/internal/models/HostedAssetStorageError";
import { downloadHostedAssetFile } from "#src/internal/services/downloadHostedAssetFile";
import { HOSTED_ASSETS_DOWNLOAD_CONCURRENCY } from "#src/services/constants";
import { getResultAsync, InvalidOperationError, noop, Operation } from "@esposter/shared";

// The planned files are fetched a few at a time into the cache.
// The bytes loaded across all of them are reported as each chunk lands.
// A file that fails its attempts is listed by its path in the error, which carries what the first of them failed with,
// While the rest are still fetched.
// A retry therefore plans only what is missing. A signal aborted stops the files not yet started and the ones in flight
export const downloadHostedAssetFiles = (
  cache: Pick<Cache, "match" | "put">,
  files: readonly HostedAssetDownloadFile[],
  onProgress: (loadedBytes: number) => void,
  signal?: AbortSignal,
): ReturnType<typeof getResultAsync<void>> =>
  getResultAsync(async () => {
    const fileIterator = files.values();
    const failures: { error: Error; path: string }[] = [];
    let loadedBytes = 0;
    const reportDeltaBytes = (deltaBytes: number): void => {
      loadedBytes += deltaBytes;
      onProgress(loadedBytes);
    };
    const readFiles = async (): Promise<void> => {
      for (const file of fileIterator) {
        if (signal?.aborted) return;
        // The workers share one iterator, and each fetches one file at a time.
        /* oxlint-disable-next-line sequential-loops/no-await-in-loop -- Bounded concurrency:
           HOSTED_ASSETS_DOWNLOAD_CONCURRENCY workers */
        await downloadHostedAssetFile(cache, file, reportDeltaBytes, signal).match(noop, (error) => {
          failures.push({ error, path: file.path });
        });
      }
    };
    const workerCount = Math.min(files.length, HOSTED_ASSETS_DOWNLOAD_CONCURRENCY);
    await Promise.all(Array.from({ length: workerCount }, readFiles));
    signal?.throwIfAborted();
    const [firstFailure] = failures;
    if (firstFailure) {
      const names = failures.map(({ path }) => path).join(", ");
      const message = `failed after its attempts, the first with: ${firstFailure.error.message}`;
      throw failures.some(({ error }) => error instanceof HostedAssetStorageError)
        ? new HostedAssetStorageError(names, message)
        : new InvalidOperationError(Operation.Read, names, message);
    }
  });
