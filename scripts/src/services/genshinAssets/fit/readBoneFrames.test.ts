import type { DecodedClip } from "#src/models/genshinAssets/shared/DecodedClip";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { readBoneFrames } from "#src/services/genshinAssets/fit/readBoneFrames";
import { describe, expect, test } from "vitest";

describe(readBoneFrames, () => {
  const BONE = "Bip001 Fixture";
  const FRAME_COUNT = 3;
  const createClip = (curves: DecodedClip["curves"]): DecodedClip => ({ curves, duration: 1, name: "Ani_Fixture" });
  const createCurve = (property: string, component: string, samples: number[]) => ({
    component,
    path: BONE,
    pathHash: 1,
    property,
    samples,
    type: AssetType.Transform,
  });

  test("each frame holds a bone's components in the order the curves name them", () => {
    expect.hasAssertions();

    const frames = readBoneFrames(
      createClip([
        createCurve("position", "x", [1, 2, 3]),
        createCurve("position", "y", [4, 5, 6]),
        createCurve("position", "z", [7, 8, 9]),
        createCurve("rotation", "x", [0, 0, 0]),
        createCurve("rotation", "y", [0, 0, 0]),
        createCurve("rotation", "z", [0, 0, 0]),
        createCurve("rotation", "w", [1, 1, 1]),
        createCurve("scale", "x", [1, 1, 1]),
        createCurve("scale", "y", [1, 1, 1]),
        createCurve("scale", "z", [1, 1, 1]),
      ]),
    );

    expect(frames[BONE]?.position).toStrictEqual([
      [1, 4, 7],
      [2, 5, 8],
      [3, 6, 9],
    ]);
    expect(frames[BONE]?.rotation).toHaveLength(FRAME_COUNT);
    expect(frames[BONE]?.rotation[0]).toStrictEqual([0, 0, 0, 1]);
  });

  test("a bone that moves no scale is refused rather than held at a made-up one", () => {
    expect.hasAssertions();

    const clip = createClip([createCurve("position", "x", [1, 2, 3]), createCurve("rotation", "w", [1, 1, 1])]);

    expect(() => readBoneFrames(clip)).toThrow(BONE);
  });
});
