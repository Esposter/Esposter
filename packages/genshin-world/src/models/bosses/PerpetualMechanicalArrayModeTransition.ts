import type { PerpetualMechanicalArrayMode } from "#src/models/bosses/PerpetualMechanicalArrayMode";

export interface PerpetualMechanicalArrayModeTransition {
  // The seconds past the mode's end that carry into the mode it enters
  carriedSeconds: number;
  perpetualMechanicalArrayMode: PerpetualMechanicalArrayMode;
}
