import type { ArrivalQueue } from "#src/models/world/ArrivalQueue";

import { runArrivalWork } from "#src/services/world/runArrivalWork";
import { describe } from "vitest";

// A queue that does each work whole as it comes, as the world's does before it is shown
export const createWholeArrivalQueue = (): ArrivalQueue => ({
  add: (work) => {
    runArrivalWork(work);
  },
});

describe.todo("createWholeArrivalQueue");
