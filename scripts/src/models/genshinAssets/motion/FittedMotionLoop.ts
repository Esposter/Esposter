import type { MotionLoopError } from "#src/models/genshinAssets/motion/MotionLoopError";
import type { CharacterMotionTrack } from "genshin-world";

// The smallest loop a fit found within its tolerance: its bones' tracks at its knots, the knot count and its error
export interface FittedMotionLoop {
  bones: Record<string, CharacterMotionTrack>;
  error: MotionLoopError;
  knotCount: number;
}
