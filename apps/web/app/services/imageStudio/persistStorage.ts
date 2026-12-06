import { getResultAsync, noop } from "@esposter/shared";

// Asks the browser to keep the model rather than evict it under storage pressure. A browser that cannot, or says no,
// Holds it as any cache does, so neither answer stops the download
export const persistStorage = (): Promise<void> =>
  getResultAsync(() => window.navigator.storage.persist()).match(noop, noop);
