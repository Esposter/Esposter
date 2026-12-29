import type { SurfacePoint } from "#src/models/genshinAssets/fit/SurfacePoint";
import type { SceneMaterial } from "genshin-engine";

import { createEffectPaintReader } from "#src/services/genshinAssets/fit/createEffectPaintReader";
import { createTexel } from "#src/services/genshinAssets/fit/createTexel.test";
import { describe, expect, test } from "vitest";

describe(createEffectPaintReader, () => {
  // A blue body with green ends, whose vertices' red says how far a point is its body and their blue how far its ends
  const colors: SceneMaterial["colors"] = {
    _BaseColor: [1, 0, 0, 1],
    _FresnelBaseColor_6: [0, 0, 1, 1],
    _FresnelColor: [0, 0, 0, 1],
    _FresnelColorB: [0, 0, 0, 1],
    _FresnelColorC: [0, 0, 0, 1],
    _FresnelEndsBaseColor_6: [0, 1, 0, 1],
  };
  const floats: SceneMaterial["floats"] = { _EndsColorMaskSwitch: 2, _FresnelPower: 2 };
  const point: SurfacePoint = { up: 0, uv: [0, 0], vertexColour: [1, 1, 0, 1] };
  const white = createTexel(255, 255, 255, 255);

  test("shows its body over its first texture, and its ends in a colour of their own", () => {
    expect.hasAssertions();

    const read = createEffectPaintReader({ colors, floats }, { first: white });

    expect(read({ ...point, vertexColour: [0, 1, 0, 1] }).shine?.color).toStrictEqual([1, 0, 0]);
    expect(read(point).shine?.color).toStrictEqual([0, 0, 1]);
    expect(read({ ...point, vertexColour: [1, 1, 1, 1] }).shine?.color).toStrictEqual([0, 1, 0]);
  });

  test("is lit for the share its material names, and gives off the rest with its rim's light", () => {
    expect.hasAssertions();

    const read = createEffectPaintReader(
      { colors: { ...colors, _FresnelColorB: [1, 0, 0, 1] }, floats: { ...floats, _ApplyLight: 0.5 } },
      {},
    );

    expect(read(point)).toStrictEqual({
      colour: [0, 0, 0.5],
      glow: [0, 0, 0],
      shine: { color: [0, 0, 0.5], rimColor: [0.5, 0, 0.5], rimPower: 2 },
    });
  });

  test("is as dim as it is seen through", () => {
    expect.hasAssertions();

    const read = createEffectPaintReader({ colors, floats }, { first: createTexel(255, 255, 255, 0) });

    expect(read({ ...point, vertexColour: [0, 1, 0, 1] }).shine?.color).toStrictEqual([0, 0, 0]);
  });

  test("holds the colour it has from afar where its material changes it as the player nears", () => {
    expect.hasAssertions();

    const read = createEffectPaintReader(
      {
        colors: {
          ...colors,
          _FresnelBaseColor_6_LerpParam: [1, 0, 1, 0],
          _FresnelBaseColor_6_Value1: [1, 1, 1, 1],
          _FresnelBaseColor_6_Value2: [1, 0, 1, 1],
        },
        floats,
      },
      {},
    );

    expect(read(point).shine?.color).toStrictEqual([1, 0, 1]);
  });
});
