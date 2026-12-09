import { HostedAssetStorageError } from "#src/internal/models/HostedAssetStorageError";
import { readStreamedBlob } from "#src/internal/services/readStreamedBlob";
import { HOSTED_ASSETS_FETCH_TIMEOUT_MS } from "#src/services/constants";
import { getResultAsync, noop, readFileResponse, withFinalizerAsync } from "@esposter/shared";

interface StoreInFlight {
  // The signal of each caller waiting on the store, undefined for a caller that cannot cancel
  callerSignals: (AbortSignal | undefined)[];
  controller: AbortController;
  store: Promise<Blob>;
}
// The stores still running, by url, so a store asked for a url already in flight joins it rather than fetching again
const storesInFlight = new Map<string, StoreInFlight>();

const forgetStore = (url: string, controller: AbortController): void => {
  if (storesInFlight.get(url)?.controller === controller) storesInFlight.delete(url);
};
// A caller's wait on the store: it ends with the store, or at once when the caller's own signal aborts. The store is
// Aborted only once every caller waiting on it has aborted, so one caller's cancel never reaches another caller's read
const awaitStore = (url: string, inFlight: StoreInFlight, signal?: AbortSignal): Promise<Blob> => {
  if (!signal) return inFlight.store;
  const { promise: aborted, reject: rejectAborted } = Promise.withResolvers<Blob>();
  signal.addEventListener(
    "abort",
    () => {
      rejectAborted(signal.reason);
      if (inFlight.callerSignals.every((callerSignal) => callerSignal?.aborted === true)) {
        forgetStore(url, inFlight.controller);
        inFlight.controller.abort(signal.reason);
      }
    },
    { once: true },
  );
  return Promise.race([inFlight.store, aborted]);
};

const startStore = (
  cache: Pick<Cache, "match" | "put">,
  url: string,
  onChunk: (byteLength: number) => void,
  signal?: AbortSignal,
): StoreInFlight => {
  const controller = new AbortController();
  // The caller that started the store gets no chunks once it has aborted, so the bytes of an
  // Ended attempt are not counted
  const reportChunk = (byteLength: number): void => {
    if (!signal?.aborted) onChunk(byteLength);
  };
  const store = withFinalizerAsync(
    async () => {
      const held = await cache.match(url);
      if (held) {
        const blob = await held.blob();
        reportChunk(blob.size);
        return blob;
      }
      const response = await readFileResponse(url, HOSTED_ASSETS_FETCH_TIMEOUT_MS, controller.signal);
      const blob = await readStreamedBlob(response, reportChunk);
      await getResultAsync(() => cache.put(url, new Response(blob))).match(noop, (error) => {
        throw new HostedAssetStorageError(url, `could not be stored: ${error.message}`);
      });
      return blob;
    },
    () => {
      forgetStore(url, controller);
    },
  );
  const inFlight: StoreInFlight = { callerSignals: [signal], controller, store };
  storesInFlight.set(url, inFlight);
  return inFlight;
};
// A file kept in the cache under its url: a url the cache already holds is answered from it, and any other is fetched,
// Each chunk of its body reported as it arrives. A file is kept only once its whole body is in, so a file cut short is
// Never kept. A store of a url already in flight joins that store and reports the file's bytes once they are in, so a
// Read the preload overlaps is held, not fetched a second time. A joined read is cancelled by its own signal only
export const holdHostedAssetFile = async (
  cache: Pick<Cache, "match" | "put">,
  url: string,
  onChunk: (byteLength: number) => void,
  signal?: AbortSignal,
): Promise<Blob> => {
  signal?.throwIfAborted();
  const inFlight = storesInFlight.get(url);
  if (inFlight) {
    inFlight.callerSignals.push(signal);
    const blob = await awaitStore(url, inFlight, signal);
    onChunk(blob.size);
    return blob;
  }
  return awaitStore(url, startStore(cache, url, onChunk, signal), signal);
};
