import type { SceneMaterial } from "genshin-engine";

import { CrystalShaderProperty } from "#src/models/genshinAssets/fit/CrystalShaderProperty";
import { createShineReader } from "#src/services/genshinAssets/fit/createShineReader";
import { createTexel } from "#src/services/genshinAssets/fit/createTexel.test";
import { assert, describe, expect, test } from "vitest";

describe(createShineReader, () => {
  const { SecondLayer } = CrystalShaderProperty;
  const colors: SceneMaterial["colors"] = {
    [`${CrystalShaderProperty.LayerColor}${SecondLayer}`]: [0, 1, 0, 1],
    [`${CrystalShaderProperty.LayerDarkTint}${SecondLayer}`]: [0, 0, 0, 1],
    [CrystalShaderProperty.DeepColor]: [0, 0, 1, 1],
    [CrystalShaderProperty.EmissionColor]: [0, 0, 1, 1],
    [CrystalShaderProperty.LayerColor]: [1, 0, 0, 1],
    [CrystalShaderProperty.RimColor]: [1, 0.5, 0, 1],
    [CrystalShaderProperty.ShallowColor]: [1, 0, 0, 1],
    [CrystalShaderProperty.ShallowDarkColor]: [0, 1, 0, 1],
  };
  const floats: SceneMaterial["floats"] = {
    [CrystalShaderProperty.EmissionPaintShare]: 1,
    [CrystalShaderProperty.EmissionStrength]: 0.5,
    [CrystalShaderProperty.IceBlend]: 2,
    [CrystalShaderProperty.IceStrength]: 0.5,
    [CrystalShaderProperty.RimPower]: 2,
    [CrystalShaderProperty.RimStrength]: 4,
    [CrystalShaderProperty.ShallowChannel]: 1,
  };
  const dark = createTexel(0, 0, 0, 0);
  const light = createTexel(255, 255, 255, 255);
  const point = { uv: [0, 0] as const, vertexColour: [1, 1, 1, 1] };
  const crystalKeywords = [
    "ENABLE_BASE_TEX_LITE_ON",
    "ENABLE_MAGIC_EMISSION_ON",
    "ENABLE_MAGIC_GLOBAL_TEXTURE_ON",
    "ENABLE_RIM_GLOW_ON",
  ];
  const drifting = { firstLayer: light, layerMask: light, mask: dark, secondLayer: light };
  const read = (
    keywords: string[],
    textures: Parameters<typeof createShineReader>[1],
    material: Partial<SceneMaterial> = {},
    vertexColour = point.vertexColour,
  ) => {
    const readShine = createShineReader({ colors, floats, keywords, ...material }, textures);
    assert.exists(readShine);
    return readShine({ ...point, vertexColour }, [0.5, 1, 1]);
  };

  test("shows each layer of a crystal's ice as far as its mask says", () => {
    expect.hasAssertions();

    expect(read(crystalKeywords, { ...drifting, layerMask: createTexel(0, 255, 0, 0) }).shine?.color).toStrictEqual([
      0.5, 0, 0,
    ]);
    expect(read(crystalKeywords, { ...drifting, layerMask: createTexel(0, 0, 255, 0) }).shine?.color).toStrictEqual([
      0, 1, 0,
    ]);
  });

  test("tints a layer between its dark and its light as its texture says", () => {
    expect.hasAssertions();

    expect(read(crystalKeywords, { ...drifting, secondLayer: dark }).shine?.color).toStrictEqual([0.5, 0, 0]);
  });

  test("gives a crystal's edges its rim's glow, over the colour painted there", () => {
    expect.hasAssertions();

    expect(read(crystalKeywords, drifting).shine).toStrictEqual({
      color: [0.5, 1, 0],
      rimColor: [2, 2, 0],
      rimPower: 2,
    });
  });

  test("adds a crystal's emission where its surface's mask says", () => {
    expect.hasAssertions();

    expect(read(crystalKeywords, { ...drifting, mask: light }).shine).toStrictEqual({
      color: [0.5, 1, 0.5],
      rimColor: [2, 2, 0.5],
      rimPower: 2,
    });
  });

  test("a block's ice glows from under its surface between its dark and its light, in no colour of its paint", () => {
    expect.hasAssertions();

    const keywords = ["ENABLE_MAGIC_PARALLAX_ON"];
    const deep = { floats: { ...floats, [CrystalShaderProperty.DeepLayer]: 1 } };

    expect(read(keywords, { ice: light }).shine?.color).toStrictEqual([0.5, 0, 0]);
    expect(read(keywords, { ice: dark }).shine?.color).toStrictEqual([0, 0.5, 0]);
    expect(read(keywords, { ice: light }, deep).shine?.color).toStrictEqual([0.5, 0, 0.5]);
  });

  test("ice is masked by the channel its material names", () => {
    expect.hasAssertions();

    const masked = { floats: { ...floats, [CrystalShaderProperty.IceMaskChannel]: 3 } };
    const layerMask = createTexel(255, 255, 0, 255);

    expect(read(["ENABLE_MAGIC_PARALLAX_ON"], { ice: light, layerMask }, masked).shine).toBeUndefined();
  });

  test.each([
    [0, [0.75, 0.5, 0.5]],
    [1, [1, 1, 1]],
  ])("ice of blend %i is drawn into the paint and gives off no light", (blend, colour) => {
    expect.hasAssertions();

    const painted = { floats: { ...floats, [CrystalShaderProperty.IceBlend]: blend } };

    expect(read(["ENABLE_MAGIC_PARALLAX_ON"], { ice: light }, painted)).toStrictEqual({ colour });
  });

  test("a lamp's glass has a rim alone, untinted by its paint, where its vertices are painted for it", () => {
    expect.hasAssertions();

    const lamp = {
      colors: { ...colors, [CrystalShaderProperty.RimVertexMask]: [0, 0, 0, 1] as [number, number, number, number] },
      floats: { ...floats, [CrystalShaderProperty.RimVertexShare]: 1 },
    };

    expect(read(["ENABLE_RIM_GLOW_ON"], {}, lamp).shine).toStrictEqual({
      color: [0, 0, 0],
      rimColor: [4, 2, 0],
      rimPower: 2,
    });
    expect(read(["ENABLE_RIM_GLOW_ON"], {}, lamp, [1, 1, 1, 0]).shine).toBeUndefined();
  });

  test("a crystal's light takes its main colour, once where its paint holds it already", () => {
    expect.hasAssertions();

    const tinted: Partial<SceneMaterial> = {
      colors: { ...colors, _Color: [0.5, 1, 1, 1], _DiffuseColor: [1, 1, 1, 1] },
    };
    const untinted = { ...tinted, floats: { ...floats, [CrystalShaderProperty.EmissionPaintShare]: 0 } };
    const redIce = { ...drifting, layerMask: createTexel(0, 255, 0, 0) };

    expect(read(crystalKeywords, redIce, tinted).shine?.color).toStrictEqual([0.5, 0, 0]);
    expect(read(crystalKeywords, redIce, untinted).shine?.color).toStrictEqual([0.5, 0, 0]);
  });

  test("a crystal that loses its paint where it shines is drawn by its light alone", () => {
    expect.hasAssertions();

    const lost = { floats: { ...floats, [CrystalShaderProperty.PaintLoss]: 1 } };

    expect(read(crystalKeywords, drifting, lost).colour).toStrictEqual([0, 0, 0]);
    expect(read(crystalKeywords, drifting).colour).toStrictEqual([0.5, 1, 1]);
  });

  test("a wall that draws none of a crystal's terms gives off nothing", () => {
    expect.hasAssertions();

    expect(createShineReader({ colors, floats, keywords: [] }, drifting)).toBeUndefined();
  });
});
