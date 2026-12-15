import { REPORTED_ROOM_CEILING_BYTES } from "#src/services/imageStudio/constants";
import { getResultAsync } from "@esposter/shared";

// The room left for the browser's storage on this device, or undefined where the browser does not say or the room is
// At the reported ceiling. A download is Not blocked on a room the browser will not say, so the confirmation can
// Still be taken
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
