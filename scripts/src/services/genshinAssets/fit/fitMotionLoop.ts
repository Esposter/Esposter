import type { FittedMotionLoop } from "#src/models/genshinAssets/motion/FittedMotionLoop";
import type { MotionTolerance } from "#src/models/genshinAssets/motion/MotionTolerance";
import type { CharacterMotionTrack } from "genshin-world";

import { measureMotionLoop } from "#src/services/genshinAssets/fit/measureMotionLoop";
import { countBoneFrames } from "#src/services/genshinAssets/fit/readBoneFrames";
import { sampleMotionKnots } from "#src/services/genshinAssets/fit/sampleMotionKnots";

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
  return fitAt(frameCount - 1);
};
