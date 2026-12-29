import type { SceneMaterial } from "genshin-engine";

import { GlowShaderProperty } from "#src/models/genshinAssets/fit/GlowShaderProperty";
import { createTexel } from "#src/services/genshinAssets/fit/createTexel.test";
import { toHaloLight } from "#src/services/genshinAssets/fit/toHaloLight";
import { describe, expect, test } from "vitest";

describe(toHaloLight, () => {
  const material: Pick<SceneMaterial, "colors" | "floats" | "keywords"> = {
    colors: { [GlowShaderProperty.Color]: [2, 0.5, 0.25, 1] },
    floats: {
      [GlowShaderProperty.Alpha]: 0.1,
      [GlowShaderProperty.DepthFade]: 63,
      [GlowShaderProperty.EdgeFade]: 1.2,
      [GlowShaderProperty.EdgePower]: 0.6,
      [GlowShaderProperty.FogShare]: 1,
      [GlowShaderProperty.NearFadeLength]: 30,
      [GlowShaderProperty.NearFadeStart]: 50,
      [GlowShaderProperty.SizeFadeLength]: 10,
      [GlowShaderProperty.SizeFadeStart]: 5,
    },
    keywords: ["ENABLE_ALPHA_SOFT_EDGE_FADE_ON"],
  };

  test("a disc's light and its fades are its material's own", () => {
    expect.hasAssertions();

    expect(toHaloLight(material)).toStrictEqual({
      color: [2, 0.5, 0.25],
      depthFade: 63,
      edgeFade: 1.2,
      edgePower: 0.6,
      hazeShare: 1,
      nearFade: { length: 30, start: 50 },
      opacity: 0.1,
      sizeFade: { length: 10, start: 5 },
    });
  });

  test("a disc whose material has no soft edge never fades edge on", () => {
    expect.hasAssertions();

    expect(toHaloLight({ ...material, keywords: [] }).edgeFade).toBe(0);
  });

  test("a disc whose colour runs through the day is lit in its midnight's", () => {
    expect.hasAssertions();

    expect(toHaloLight(material, createTexel(255, 0, 255)).color).toStrictEqual([2, 0, 0.25]);
  });
});
