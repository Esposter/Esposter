import type { MotionLoopError } from "#src/models/genshinAssets/motion/MotionLoopError";
import type { CharacterMotionTrack } from "genshin-world";

import { MotionMeasure } from "#src/models/genshinAssets/motion/MotionMeasure";
import { computeSamples } from "#src/services/genshinAssets/fit/computeSamples";
import { computeWorst } from "#src/services/genshinAssets/fit/computeWorst";
import { computeMean } from "#src/services/recreation/statistics/computeMean";

// A loop's error against the frames it was fitted to: the worst and mean of each measure over every bone at every frame
export const measureMotionLoop = (
  frames: Record<string, CharacterMotionTrack>,
  knots: Record<string, CharacterMotionTrack>,
): MotionLoopError => {
  const samples = computeSamples(frames, knots);
  const worstPosition = computeWorst(samples, MotionMeasure.PositionMetres);
  const worstRotation = computeWorst(samples, MotionMeasure.RotationDegrees);
  return {
    meanPositionMetres: computeMean(samples.map(({ positionMetres }) => positionMetres)),
    meanRotationDegrees: computeMean(samples.map(({ rotationDegrees }) => rotationDegrees)),
    worstPositionBone: worstPosition.bone,
    worstPositionMetres: worstPosition.positionMetres,
    worstRotationBone: worstRotation.bone,
    worstRotationDegrees: worstRotation.rotationDegrees,
    worstScale: Math.max(...samples.map(({ scale }) => scale)),
  };
};
