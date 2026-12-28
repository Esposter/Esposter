import type { Texture } from "#src/models/genshinAssets/fit/Texture";

import { CrystalShaderProperty } from "#src/models/genshinAssets/fit/CrystalShaderProperty";
import { createCrystalShineReader } from "#src/services/genshinAssets/fit/createCrystalShineReader";
import { describe, expect, test } from "vitest";

const createTexel = (texel: number[]): Texture => ({
  data: Buffer.from(texel),
  info: { channels: texel.length, height: 1, width: 1 },
});

describe(createCrystalShineReader, () => {
  const { SecondLayer } = CrystalShaderProperty;
  const colors: Record<string, [number, number, number, number]> = {
    [`${CrystalShaderProperty.LayerColor}${SecondLayer}`]: [0, 1, 0, 1],
    [`${CrystalShaderProperty.LayerDarkTint}${SecondLayer}`]: [0, 0, 0, 1],
    [CrystalShaderProperty.EmissionColor]: [0, 0, 1, 1],
    [CrystalShaderProperty.LayerColor]: [1, 0, 0, 1],
    [CrystalShaderProperty.RimColor]: [1, 0.5, 0, 1],
  };
  const floats = {
    [CrystalShaderProperty.EmissionStrength]: 0.5,
    [CrystalShaderProperty.RimPower]: 2,
    [CrystalShaderProperty.RimStrength]: 4,
  };
  const dark = createTexel([0, 0, 0, 0]);
  const light = createTexel([255, 255, 255, 255]);
  const point = { uv: [0, 0] as const, vertexColour: [1, 1, 1, 1] };
  const textures = { firstLayer: light, layerMask: light, mask: dark, secondLayer: light };

  test("shows each layer of a crystal's ice as far as its mask says", () => {
    expect.hasAssertions();

    const readFirst = createCrystalShineReader(
      { colors, floats },
      { ...textures, layerMask: createTexel([0, 255, 0, 0]) },
    );
    const readSecond = createCrystalShineReader(
      { colors, floats },
      { ...textures, layerMask: createTexel([0, 0, 255, 0]) },
    );

    expect(readFirst(point, [1, 1, 1]).color).toStrictEqual([1, 0, 0]);
    expect(readSecond(point, [1, 1, 1]).color).toStrictEqual([0, 1, 0]);
  });

  test("tints a layer between its dark and its light as its texture says", () => {
    expect.hasAssertions();

    const read = createCrystalShineReader({ colors, floats }, { ...textures, secondLayer: dark });

    expect(read(point, [1, 1, 1]).color).toStrictEqual([1, 0, 0]);
  });

  test("gives a crystal's edges its rim's glow, over the colour painted there", () => {
    expect.hasAssertions();

    const read = createCrystalShineReader({ colors, floats }, textures);
    const { rimColor, rimPower } = read(point, [0.5, 1, 1]);

    expect(rimColor).toStrictEqual([2, 2, 0]);
    expect(rimPower).toBe(2);
  });

  test("adds a crystal's emission where its surface's mask says", () => {
    expect.hasAssertions();

    const read = createCrystalShineReader({ colors, floats }, { ...textures, mask: light });
    const { color, rimColor } = read(point, [1, 1, 1]);

    expect(color).toStrictEqual([1, 1, 0.5]);
    expect(rimColor).toStrictEqual([4, 2, 0.5]);
  });
});
