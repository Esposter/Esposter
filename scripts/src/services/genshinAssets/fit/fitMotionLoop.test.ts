import type { DecodedClip } from "#src/models/genshinAssets/shared/DecodedClip";
import type { DecodedCurve } from "#src/models/genshinAssets/shared/DecodedCurve";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { MOTION_TOLERANCE } from "#src/services/genshinAssets/fit/constants";
import { fitMotionLoop } from "#src/services/genshinAssets/fit/fitMotionLoop";
import { measureMotionLoop } from "#src/services/genshinAssets/fit/measureMotionLoop";
import { readBoneFrames } from "#src/services/genshinAssets/fit/readBoneFrames";
import { sampleMotionKnots } from "#src/services/genshinAssets/fit/sampleMotionKnots";
import { describe, expect, test } from "vitest";

describe(fitMotionLoop, () => {
  // One second of frames at the game's sixty a second, a bone turning about its z axis and swaying along x
  const FRAME_COUNT = 61;
  const DURATION = 1;
  const BONE = "Bip001 Fixture";
  const ROTATION_AMPLITUDE_DEGREES = 40;
  const SWAY_AMPLITUDE_METRES = 0.05;
  const TOLERANCE = MOTION_TOLERANCE;
  // Two knots hold the swing's start, middle and stop only, so the peak between them is far past the tolerance
  const COARSE_KNOT_COUNT = 2;

  const createCurve = (property: string, component: string, samples: number[]): DecodedCurve => ({
    component,
    path: BONE,
    pathHash: 1,
    property,
    samples,
    type: AssetType.Transform,
  });
  const createSwingClip = (): DecodedClip => {
    const spans = Array.from({ length: FRAME_COUNT }, (_value, index) => index / (FRAME_COUNT - 1));
    const angles = spans.map((span) => ((ROTATION_AMPLITUDE_DEGREES * Math.PI) / 180) * Math.sin(2 * Math.PI * span));
    const zeros = spans.map(() => 0);
    const ones = spans.map(() => 1);
    return {
      curves: [
        createCurve(
          "position",
          "x",
          spans.map((span) => SWAY_AMPLITUDE_METRES * Math.sin(2 * Math.PI * span)),
        ),
        createCurve("position", "y", zeros),
        createCurve("position", "z", zeros),
        createCurve("rotation", "x", zeros),
        createCurve("rotation", "y", zeros),
        createCurve(
          "rotation",
          "z",
          angles.map((angle) => Math.sin(angle / 2)),
        ),
        createCurve(
          "rotation",
          "w",
          angles.map((angle) => Math.cos(angle / 2)),
        ),
        createCurve("scale", "x", ones),
        createCurve("scale", "y", ones),
        createCurve("scale", "z", ones),
      ],
      duration: DURATION,
      name: "Ani_Fixture_Swing",
    };
  };

  test("a fitted loop stays within the tolerance at every decoded frame", () => {
    expect.hasAssertions();

    const frames = readBoneFrames(createSwingClip());
    const { bones, knotCount } = fitMotionLoop(frames, TOLERANCE);
    // The error is measured again here, on the loop the fit returned, so a loop that strays fails whatever the fit
    // Reports
    const error = measureMotionLoop(frames, bones);

    expect(error.worstRotationDegrees).toBeLessThanOrEqual(TOLERANCE.rotationDegrees);
    expect(error.worstPositionMetres).toBeLessThanOrEqual(TOLERANCE.positionMetres);
    expect(error.worstScale).toBeLessThanOrEqual(TOLERANCE.scale);
    // The size comes from the tolerance, so the loop is smaller than the frames it was fitted to
    expect(knotCount).toBeLessThan(FRAME_COUNT - 1);
  });

  test("a loop with too few knots strays past the tolerance", () => {
    expect.hasAssertions();

    const frames = readBoneFrames(createSwingClip());
    const error = measureMotionLoop(frames, sampleMotionKnots(frames, COARSE_KNOT_COUNT));

    expect(error.worstRotationDegrees).toBeGreaterThan(TOLERANCE.rotationDegrees);
  });

  test("a motion whose error is not finite is refused, since no loop can be judged within the tolerance", () => {
    expect.hasAssertions();

    // A zero quaternion has no angle, so every loop's rotation error is not a number and no comparison counts it
    const frames = {
      [BONE]: {
        position: Array.from({ length: FRAME_COUNT }, () => [0, 0, 0]),
        rotation: Array.from({ length: FRAME_COUNT }, () => [0, 0, 0, 0]),
        scale: Array.from({ length: FRAME_COUNT }, () => [1, 1, 1]),
      },
    };

    expect(() => fitMotionLoop(frames, TOLERANCE)).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: Bip001 Fixture, fits no loop with a finite error]`,
    );
  });
});
