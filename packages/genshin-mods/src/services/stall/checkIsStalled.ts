import type { BackgroundWork } from "../../../types";

import { STALL_MILLISECONDS } from "../constants";

// What counts as stalled: work not yet told, whose last output is the threshold or more before `now`.
// Work told once is not told again, and work still writing is left alone
export const checkIsStalled = (work: Pick<BackgroundWork, "isTold">, lastOutputAt: number, now: number): boolean =>
  !work.isTold && now - lastOutputAt >= STALL_MILLISECONDS;
