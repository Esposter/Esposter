import type { MotionSample } from "#src/models/genshinAssets/motion/MotionSample";
import type { CharacterMotionTrack } from "genshin-world";

import { computeLargestDifference } from "#src/services/genshinAssets/fit/computeLargestDifference";
import { computeRotationDegrees } from "#src/services/genshinAssets/fit/computeRotationDegrees";
import { interpolateValues } from "#src/services/genshinAssets/fit/interpolateValues";
import { takeOne } from "@esposter/shared";

// Every bone at every frame of the decoded tracks, the loop's pose there measured against the decoded one. A frame's
// Span is its place in the clip, so the loop is read at the same span the decoded frame is
export const computeSamples = (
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
