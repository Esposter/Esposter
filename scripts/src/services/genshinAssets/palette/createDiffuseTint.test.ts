import { createDiffuseTint } from "#src/services/genshinAssets/palette/createDiffuseTint";
import { describe, expect, test } from "vitest";

describe(createDiffuseTint, () => {
  const colors: Record<string, [number, number, number, number]> = { _DiffuseColor: [0.5, 0, 1, 0.5] };

  test("tints every texel whole where the material does not mask its tint", () => {
    expect.hasAssertions();

    expect(createDiffuseTint({ colors, floats: { _DiffuseAlphaUse: 0 } })(0)).toStrictEqual([0.5, 0, 1]);
  });

  test("masks the tint by the texture's alpha times its own where the material asks for it", () => {
    expect.hasAssertions();

    const getTint = createDiffuseTint({ colors, floats: { _DiffuseAlphaUse: 1 } });

    expect(getTint(0)).toStrictEqual([1, 1, 1]);
    expect(getTint(1)).toStrictEqual([0.75, 0.5, 1]);
  });

  test("leaves a texture as painted where its material has no tint", () => {
    expect.hasAssertions();

    expect(createDiffuseTint({ colors: {}, floats: {} })(1)).toStrictEqual([1, 1, 1]);
  });
});
