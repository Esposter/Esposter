import type { MotionLoopError } from "#src/models/genshinAssets/motion/MotionLoopError";
import type { CharacterMotionTrack } from "genshin-world";

import { MotionMeasure } from "#src/models/genshinAssets/motion/MotionMeasure";
import { computeDotProduct } from "#src/services/genshinAssets/fit/computeDotProduct";
import { interpolateValues } from "#src/services/genshinAssets/fit/interpolateValues";
import { takeOne } from "@esposter/shared";

// One bone at one frame: how far the loop's pose there is from the decoded pose, by each measure
interface MotionSample {
  bone: string;
  positionMetres: number;
  rotationDegrees: number;
  scale: number;
}
// The angle between two quaternions, the smaller of the two arcs between them
const computeRotationDegrees = (from: number[], to: number[]): number => {
  const dot = computeDotProduct(from, to);
  const fromLength = Math.hypot(...from);
  const toLength = Math.hypot(...to);
  const cosine = Math.min(Math.abs(dot) / (fromLength * toLength), 1);
  return ((2 * Math.acos(cosine)) / Math.PI) * 180;
};
// The largest difference between two vectors' components, a scale's error
const computeLargestDifference = (from: number[], to: number[]): number =>
  Math.max(...from.map((component, index) => Math.abs(component - takeOne(to, index))));
// Every bone at every frame of the decoded tracks, the loop's pose there measured against the decoded one. A frame's
// Span is its place in the clip, so the loop is read at the same span the decoded frame is
const computeSamples = (
  frames: Record<string, CharacterMotionTrack>,
  knots: Record<string, CharacterMotionTrack>,
): MotionSample[] =>
  Object.entries(frames).flatMap(([bone, track]) => {
    const loop = takeOne(knots, bone);
    const frameCount = track.position.length;
    return track.position.map((decodedPosition, frame) => {
      const span = frame / Math.max(frameCount - 1, 1);
      const loopPosition = interpolateValues(loop.position, span, false);
      const loopRotation = interpolateValues(loop.rotation, span, true);
      const loopScale = interpolateValues(loop.scale, span, false);
      return {
        bone,
        positionMetres: Math.hypot(
          ...decodedPosition.map((component, index) => component - takeOne(loopPosition, index)),
        ),
        rotationDegrees: computeRotationDegrees(takeOne(track.rotation, frame), loopRotation),
        scale: computeLargestDifference(takeOne(track.scale, frame), loopScale),
      };
    });
  });
const computeMean = (values: number[]): number => values.reduce((sum, value) => sum + value, 0) / values.length;
// The sample with the largest value of a measure, and the value
const computeWorst = (samples: MotionSample[], measure: MotionMeasure): MotionSample =>
  samples.reduce((worst, sample) => (sample[measure] > worst[measure] ? sample : worst));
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
