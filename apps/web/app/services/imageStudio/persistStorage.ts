import { getResultAsync, noop } from "@esposter/shared";

// Asks the browser to keep the model rather than evict it under storage pressure. A browser that cannot ask holds it as
// Any cache does, so the failure is logged and the download goes on
export const persistStorage = (): Promise<void> =>
  getResultAsync(() => window.navigator.storage.persist()).match(noop, console.error);
