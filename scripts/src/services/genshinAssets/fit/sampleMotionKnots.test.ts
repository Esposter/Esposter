import type { CharacterMotionTrack } from "genshin-world";

import { sampleMotionKnots } from "#src/services/genshinAssets/fit/sampleMotionKnots";
import { describe, expect, test } from "vitest";

describe(sampleMotionKnots, () => {
  // A bone whose x position is its frame's index, so each knot's value names the frame it was read at
  const FRAME_COUNT = 5;
  const KNOT_COUNT = 2;
  const BONE = "Bip001 Fixture";
  const createTrack = (): CharacterMotionTrack => {
    const values = Array.from({ length: FRAME_COUNT }, (_value, index) => [index, 0, 0]);
    return { position: values, rotation: values.map(() => [0, 0, 0, 1]), scale: values.map(() => [1, 1, 1]) };
  };

  test("A clip's bone track is sampled over its loop", () => {
    expect.hasAssertions();

    const knots = sampleMotionKnots({ [BONE]: createTrack() }, KNOT_COUNT);

    // The knots sit at the start, the middle and the stop of the span, so the frames at 0, 2 and 4 are the knots
    expect(knots[BONE]?.position.map(([x]) => x)).toStrictEqual([0, 2, 4]);
  });
});
