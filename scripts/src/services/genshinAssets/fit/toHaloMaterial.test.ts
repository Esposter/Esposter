import { GlowShaderProperty } from "#src/models/genshinAssets/fit/GlowShaderProperty";
import { toHaloMaterial } from "#src/services/genshinAssets/fit/toHaloMaterial";
import { describe, expect, test } from "vitest";

describe(toHaloMaterial, () => {
  const floats = {
    [GlowShaderProperty.Alpha]: 1,
    [GlowShaderProperty.DepthFade]: 17,
    [GlowShaderProperty.DestinationBlend]: 1,
    [GlowShaderProperty.NearFadeLength]: 10,
    [GlowShaderProperty.NearFadeStart]: 1,
  };
  const haloMaterial = { depthFade: 17, nearFade: { length: 10, start: 1 } };
  const name = "Glow_MPB_01";

  test("a disc that adds its light fades as its material states", () => {
    expect.hasAssertions();

    expect(toHaloMaterial({ floats, keywords: [], name })).toStrictEqual(haloMaterial);
  });

  test("a disc blended over what is behind it covers it", () => {
    expect.hasAssertions();

    expect(
      toHaloMaterial({ floats: { ...floats, [GlowShaderProperty.DestinationBlend]: 10 }, keywords: [], name }),
    ).toStrictEqual({ ...haloMaterial, isCovering: true });
  });

  test("a disc seen between two distances turns to the camera", () => {
    expect.hasAssertions();

    const farFloats = {
      [GlowShaderProperty.FarFade]: 1,
      [GlowShaderProperty.FarFadeLength]: 20,
      [GlowShaderProperty.FarFadeStart]: 550,
    };

    expect(
      toHaloMaterial({ floats: { ...floats, ...farFloats }, keywords: ["ENABLE_FACE_CAMERA_ON"], name }),
    ).toStrictEqual({ ...haloMaterial, farFade: { length: 20, start: 550 }, isFacing: true });
  });

  test("a material outside the tables states its discs' strength", () => {
    expect.hasAssertions();

    expect(toHaloMaterial({ floats, keywords: [], name: "Glow_01" })).toStrictEqual({ ...haloMaterial, opacity: 1 });
  });
});
