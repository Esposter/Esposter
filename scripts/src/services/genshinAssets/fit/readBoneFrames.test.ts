import type { DecodedClip } from "#src/models/genshinAssets/shared/DecodedClip";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { readBoneFrames } from "#src/services/genshinAssets/fit/readBoneFrames";
import { describe, expect, test } from "vitest";

const createClip = (curves: DecodedClip["curves"]): DecodedClip => ({ curves, duration: 1, name: "Ani_Fixture" });

describe(readBoneFrames, () => {
  const BONE = "Bip001 Fixture";
  const createCurve = (property: string, component: string, samples: number[]) => ({
    component,
    path: BONE,
    pathHash: 1,
    property,
    samples,
    type: AssetType.Transform,
  });

  test("a bone that moves no scale is refused rather than held at a made-up one", () => {
    expect.hasAssertions();

    const clip = createClip([createCurve("position", "x", [1, 2, 3]), createCurve("rotation", "w", [1, 1, 1])]);

    expect(() => readBoneFrames(clip)).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: Bip001 Fixture, moves no scale in Ani_Fixture]`,
    );
  });

  test("a curve with no samples is refused, naming its bone", () => {
    expect.hasAssertions();

    const clip = createClip([
      createCurve("position", "x", [1, 2, 3]),
      createCurve("rotation", "w", []),
      createCurve("scale", "x", [1, 1, 1]),
    ]);

    expect(() => readBoneFrames(clip)).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: Bip001 Fixture, has a curve with no samples in Ani_Fixture]`,
    );
  });
});
