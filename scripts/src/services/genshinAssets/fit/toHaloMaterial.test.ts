import { GlowShaderProperty } from "#src/models/genshinAssets/fit/GlowShaderProperty";
import { toHaloMaterial } from "#src/services/genshinAssets/fit/toHaloMaterial";
import { describe, expect, test } from "vitest";

describe(toHaloMaterial, () => {
  test("a disc blended over what is behind it covers it", () => {
    expect.hasAssertions();

    expect(
      toHaloMaterial({ colors: {}, floats: { [GlowShaderProperty.DestinationBlend]: 1 }, keywords: [] }),
    ).toStrictEqual({});
    expect(
      toHaloMaterial({ colors: {}, floats: { [GlowShaderProperty.DestinationBlend]: 10 }, keywords: [] }),
    ).toStrictEqual({ isCovering: true });
  });

  test("a disc seen between two distances turns to the camera", () => {
    expect.hasAssertions();

    const floats = {
      [GlowShaderProperty.FarFade]: 1,
      [GlowShaderProperty.FarFadeLength]: 20,
      [GlowShaderProperty.FarFadeStart]: 550,
    };

    expect(toHaloMaterial({ colors: {}, floats, keywords: ["ENABLE_FACE_CAMERA_ON"] })).toStrictEqual({
      farFade: { length: 20, start: 550 },
      isFacing: true,
    });
  });

  test("a ray's light is its even light, its streaks and its ramp, each by its own measure", () => {
    expect.hasAssertions();

    const material = {
      colors: {
        [GlowShaderProperty.BeamRampTiling]: [2, 1.5, 0, -0.25],
        [GlowShaderProperty.BeamStreakTiling]: [0.5, 0, 0, 0],
      },
      floats: { [GlowShaderProperty.BeamLight]: 2, [GlowShaderProperty.BeamStreakLight]: 3 },
      keywords: ["ENABLE_MASK_TEX_ON_COPYID_1"],
    } satisfies Parameters<typeof toHaloMaterial>[0];

    expect(toHaloMaterial(material)).toStrictEqual({
      beam: { baseLight: 2, rampOffset: -0.25, rampScale: 1.5, streakLight: 3, streakScale: 0.5 },
    });
  });
});
