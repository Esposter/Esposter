import { mirroredReadsInFlight } from "#scripts/gameData/mirror/mirroredReadsInFlight";
import { withFinalizerAsync } from "@esposter/shared";

// One mirrored read, counted as in flight from the call until its bytes settle, whichever way they settle. The import
// Inside `readMirrored` runs synchronously up to its first await, so the read is in the set before the call returns
export const trackMirroredRead = <T>(readMirrored: () => Promise<T>): Promise<T> => {
  const read = withFinalizerAsync(readMirrored, () => {
    mirroredReadsInFlight.delete(read);
  });
  mirroredReadsInFlight.add(read);
  return read;
};
