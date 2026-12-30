import type { ArrivalWork } from "#src/models/world/ArrivalWork";

// Does the whole of a work at once
export const runArrivalWork = (work: ArrivalWork): void => {
  let isUnfinished = true;
  while (isUnfinished) isUnfinished = work(Infinity);
};
