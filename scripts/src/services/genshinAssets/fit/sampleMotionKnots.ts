import type { CharacterMotionTrack } from "genshin-world";

import { interpolateValues } from "#src/services/genshinAssets/fit/interpolateValues";

// Each bone's track read at `knotCount + 1` evenly spaced spans of its clip, from the first to the last, so the knots
// Hold the clip's own pose at each span. A knot count of one less than the frames holds every frame exactly
export const sampleMotionKnots = (
  frames: Record<string, CharacterMotionTrack>,
  knotCount: number,
): Record<string, CharacterMotionTrack> => {
  const spans = Array.from({ length: knotCount + 1 }, (_value, index) => index / knotCount);
  return Object.fromEntries(
    Object.entries(frames).map(([bone, track]): [string, CharacterMotionTrack] => [
      bone,
      {
        position: spans.map((span) => interpolateValues(track.position, span, false)),
        rotation: spans.map((span) => interpolateValues(track.rotation, span, true)),
        scale: spans.map((span) => interpolateValues(track.scale, span, false)),
      },
    ]),
  );
};
