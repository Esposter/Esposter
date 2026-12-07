import type { FittedMotionLoop } from "#src/models/genshinAssets/motion/FittedMotionLoop";
import type { MotionTolerance } from "#src/models/genshinAssets/motion/MotionTolerance";
import type { CharacterMotionTrack } from "genshin-world";

import { measureMotionLoop } from "#src/services/genshinAssets/fit/measureMotionLoop";
import { countBoneFrames } from "#src/services/genshinAssets/fit/readBoneFrames";
import { sampleMotionKnots } from "#src/services/genshinAssets/fit/sampleMotionKnots";
import { InvalidOperationError, Operation } from "@esposter/shared";

// The fewest knots whose loop stays within the tolerance at every decoded frame, so the size is the error's and not a
// Count chosen by hand. A knot for every frame holds each frame exactly, so the search always ends there at the latest
export const fitMotionLoop = (
  frames: Record<string, CharacterMotionTrack>,
  tolerance: MotionTolerance,
): FittedMotionLoop => {
  const frameCount = countBoneFrames(frames);
  const fitAt = (knotCount: number): FittedMotionLoop => {
    const bones = sampleMotionKnots(frames, knotCount);
    return { bones, error: measureMotionLoop(frames, bones), knotCount };
  };
  for (let knotCount = 1; knotCount < frameCount - 1; knotCount++) {
    const fitted = fitAt(knotCount);
    if (
      fitted.error.worstPositionMetres <= tolerance.positionMetres &&
      fitted.error.worstRotationDegrees <= tolerance.rotationDegrees &&
      fitted.error.worstScale <= tolerance.scale
    )
      return fitted;
  }
  // A knot for every frame reproduces the frames, so an error that is not a number is the frames' own. A zero
  // Quaternion has no angle to measure, and no comparison above counts it, so the fit is refused rather than returned
  const lastFit = fitAt(frameCount - 1);
  const { worstPositionMetres, worstRotationDegrees, worstScale } = lastFit.error;
  if (!Number.isFinite(worstPositionMetres) || !Number.isFinite(worstRotationDegrees) || !Number.isFinite(worstScale))
    throw new InvalidOperationError(Operation.Read, Object.keys(frames).join(", "), "fits no loop with a finite error");
  return lastFit;
};
