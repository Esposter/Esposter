import { GlowShaderProperty } from "#src/models/genshinAssets/fit/GlowShaderProperty";
import { toHaloMaterial } from "#src/services/genshinAssets/fit/toHaloMaterial";
import { describe, expect, test } from "vitest";

describe(toHaloMaterial, () => {
  test("a disc blended over what is behind it covers it", () => {
    expect.hasAssertions();

    expect(toHaloMaterial({ floats: { [GlowShaderProperty.DestinationBlend]: 1 }, keywords: [] })).toStrictEqual({});
    expect(toHaloMaterial({ floats: { [GlowShaderProperty.DestinationBlend]: 10 }, keywords: [] })).toStrictEqual({
      isCovering: true,
    });
  });

  test("a disc seen between two distances turns to the camera", () => {
    expect.hasAssertions();

    const floats = {
      [GlowShaderProperty.FarFade]: 1,
      [GlowShaderProperty.FarFadeLength]: 20,
      [GlowShaderProperty.FarFadeStart]: 550,
    };

    expect(toHaloMaterial({ floats, keywords: ["ENABLE_FACE_CAMERA_ON"] })).toStrictEqual({
      farFade: { length: 20, start: 550 },
      isFacing: true,
    });
  });
});
