/* oxlint-disable sequential-loops/no-await-in-loop -- Each step reads the last: a pass waits on what the one before
   started, and a read settling starts the next */
import { mirroredReadsInFlight } from "#scripts/gameData/mirror/mirroredReadsInFlight";
import { describe, vi } from "vitest";

// A read resolves in microtasks, a read that imports its module first resolves once the import has settled, and a
// Mirrored read from the hosted game data settles when its bytes come from the cache or the download. Each pass waits
// For the mirrored reads in flight and then a macrotask, since a read settling starts the next one (an index, then its
// Entry), and the loop goes round again while a read is still in flight
export const flushReads = async () => {
  do {
    await Promise.allSettled(mirroredReadsInFlight);
    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });
    await vi.dynamicImportSettled();
  } while (mirroredReadsInFlight.size > 0);
};

describe.todo("flushReads");
