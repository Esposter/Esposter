import { getResultAsync } from "@esposter/shared";

// The room left for the browser's storage on this device, or undefined where the browser gives no estimate. A download
// Is not blocked on a room the browser will not say, so the confirmation can still be taken
export const readFreeStorageBytes = (): Promise<number | undefined> =>
  getResultAsync(() => window.navigator.storage.estimate()).match(
    ({ quota, usage }) => (quota === undefined || usage === undefined ? undefined : quota - usage),
    // A browser without a storage manager says nothing about its room, so the room is unknown and not none
    () => undefined,
  );
