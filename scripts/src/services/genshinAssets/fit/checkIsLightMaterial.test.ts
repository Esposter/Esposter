import { GlowShaderProperty } from "#src/models/genshinAssets/fit/GlowShaderProperty";
import { checkIsLightMaterial } from "#src/services/genshinAssets/fit/checkIsLightMaterial";
import { describe, expect, test } from "vitest";

describe(checkIsLightMaterial, () => {
  test("a material that adds to what stands behind it is light", () => {
    expect.hasAssertions();

    expect(checkIsLightMaterial({ floats: { [GlowShaderProperty.DestinationBlend]: 1 } })).toBe(true);
  });

  test.each([
    ["a solid one, which names no blend", {}],
    ["one that covers what stands behind it", { [GlowShaderProperty.DestinationBlend]: 10 }],
  ])("%s is not", (_title, floats) => {
    expect.hasAssertions();

    expect(checkIsLightMaterial({ floats })).toBe(false);
  });
});
