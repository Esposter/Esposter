import type { ArrivalWork } from "#src/models/world/ArrivalWork";

// Takes the work an arriving region brings, so everything that comes with it is not done in the one frame
export interface ArrivalQueue {
  add: (work: ArrivalWork) => void;
}
