import { getResultAsync } from "@esposter/shared";

// The most free room a browser reports, whatever the disk holds: Chrome answers every site this much so that a quota
// Identifies no device. A figure at it says only that there is at least this much, which is less than the model
const REPORTED_ROOM_CEILING_BYTES = 10 * 2 ** 30;
// The room left for the browser's storage on this device, or undefined where the browser does not say. A download is
// Not blocked on a room the browser will not say, so the confirmation can still be taken
export const readFreeStorageBytes = (): Promise<number | undefined> =>
  getResultAsync(() => window.navigator.storage.estimate()).match(
    ({ quota, usage }) => {
      if (quota === undefined || usage === undefined) return undefined;

      const freeBytes = quota - usage;
      return freeBytes < REPORTED_ROOM_CEILING_BYTES ? freeBytes : undefined;
    },
    // A browser without a storage manager says nothing about its room, so the room is unknown and not none
    () => undefined,
  );
