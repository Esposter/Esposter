import type { PanzoomState } from "#src/internal/models/panzoom/PanzoomState";

// The values after a change, which every event carries as its detail and every method that changes the transform
// Returns
export interface PanzoomEventDetail extends PanzoomState {
  isSVG: boolean;
  originalEvent?: Event | undefined;
}
