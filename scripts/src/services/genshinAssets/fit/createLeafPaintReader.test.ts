import type { SurfacePoint } from "#src/models/genshinAssets/fit/SurfacePoint";
import type { Texture } from "#src/models/genshinAssets/fit/Texture";
import type { SceneMaterial } from "genshin-engine";

import { createLeafPaintReader } from "#src/services/genshinAssets/fit/createLeafPaintReader";
import { describe, expect, test } from "vitest";

const createMasks = (lightness: number, snowiness: number, cover: number, leafShare: number): Texture => ({
  data: Buffer.from([lightness, snowiness, cover, leafShare]),
  info: { channels: 4, height: 1, width: 1 },
});

describe(createLeafPaintReader, () => {
  const colors: SceneMaterial["colors"] = {
    _BranchColor: [0, 0, 1, 1],
    _LeafColor: [1, 0, 0, 1],
    _LeafColor2: [0, 1, 0, 1],
    _SnowColor: [1, 1, 1, 1],
  };
  const material: SceneMaterial = { colors, floats: { _CutOff: 0.5 }, keywords: [], name: "a", textures: {} };
  const snowy: SceneMaterial = {
    ...material,
    floats: { _SnowAOScale: 1, _SnowIntensity: 1, _SnowOffset: -1, _SnowSoft: 1 },
  };
  const point: SurfacePoint = { up: 0, uv: [0, 0], vertexColour: [1, 1, 1, 1] };
  const glow = [0, 0, 0];

  test.each([
    { colour: [1, 0, 0], leafShare: 255, lightness: 0, title: "its dark colour where its masks are dark" },
    { colour: [0, 1, 0], leafShare: 255, lightness: 255, title: "its light colour where its masks are light" },
    { colour: [0, 0, 1], leafShare: 0, lightness: 255, title: "its twig's colour where its masks hold no leaf" },
  ])("draws a leaf in $title", ({ colour, leafShare, lightness }) => {
    expect.hasAssertions();

    const read = createLeafPaintReader(material, { masks: createMasks(lightness, 0, 255, leafShare) });

    expect(read(point)).toStrictEqual({ colour, glow });
  });

  test("draws a leaf brighter the more it looks up", () => {
    expect.hasAssertions();

    const read = createLeafPaintReader(material, { masks: createMasks(0, 0, 255, 255) });

    expect(read({ ...point, up: 1 })).toStrictEqual({ colour: [2, 0, 0], glow });
  });

  test("draws a leaf in the palette its material's index names", () => {
    expect.hasAssertions();

    // The table's second palette, whose dark is its first three values and whose top is not laid on
    const palettes: Texture = {
      data: Buffer.alloc(5 * 6 * 4, 0).fill(255, 6 * 4 + 2, 6 * 4 + 3),
      info: { channels: 4, height: 1, width: 30 },
    };
    const read = createLeafPaintReader(
      { ...material, floats: { _LUTIndex: 2 } },
      { masks: createMasks(0, 0, 255, 255), palettes },
    );

    expect(read(point)).toStrictEqual({ colour: [0, 0, 1], glow });
  });

  test("cuts a point out where its masks cover it less than the material asks", () => {
    expect.hasAssertions();

    const read = createLeafPaintReader(material, { masks: createMasks(0, 0, 0, 255) });

    expect(read(point)).toStrictEqual({ colour: [1, 0, 0], glow, isCutOut: true });
  });

  test.each([
    { colour: [1, 1, 1], openness: 1, title: "lays snow on a face that looks up", up: 1 },
    { colour: [1, 0, 0], openness: 1, title: "lays no snow on a face that stands", up: 0 },
    { colour: [2, 0, 0], openness: 0, title: "lays no snow in the crown's hollows", up: 1 },
  ])("$title", ({ colour, openness, up }) => {
    expect.hasAssertions();

    const read = createLeafPaintReader(snowy, { masks: createMasks(0, 255, 255, 255) });

    expect(read({ ...point, up, vertexColour: [1, 1, 1, openness] })).toStrictEqual({ colour, glow });
  });
});
