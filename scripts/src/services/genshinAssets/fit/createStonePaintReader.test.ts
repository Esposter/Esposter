import type { SurfacePoint } from "#src/models/genshinAssets/fit/SurfacePoint";
import type { SceneMaterial } from "genshin-engine";

import { createStonePaintReader } from "#src/services/genshinAssets/fit/createStonePaintReader";
import { createTexel } from "#src/services/genshinAssets/fit/createTexel.test";
import { describe, expect, test } from "vitest";

// What a stone drawn in its three colours by its normal map is switched on by
const RAMP_KEYWORD = "ENABLE_RAMP_DIFFUSE_AND_SMOOTHNESS_ON";
const createMaterial = (material: Partial<SceneMaterial>): SceneMaterial => ({
  colors: {},
  floats: {},
  keywords: [RAMP_KEYWORD],
  name: "a",
  textures: {},
  ...material,
});

describe(createStonePaintReader, () => {
  const colors: SceneMaterial["colors"] = {
    _LerpColorA: [0, 0, 1, 1],
    _LerpColorB: [1, 0, 0, 1],
    _LerpColorBase: [0, 1, 0, 1],
  };
  const point: SurfacePoint = { up: 1, uv: [0, 0], vertexColour: [1, 1, 1, 1] };
  const snow = [0.353, 0.353, 0.353];
  // A material that lays its snow by projection wherever a face looks up at all
  const coverFloats = {
    _CoverProjOffset: -1,
    _CoverSoft: 1,
    _EnableGrassCoverMask: 1,
    _HeightBlendOffset: 1,
    _HeightBlendSpread: 10,
    _InverseHeightBlend: 1,
    _IsProjection: 1,
    _VertColorChannel: 2,
  };

  test.each([
    { blue: 0, colour: [1, 0, 0] },
    { blue: 255, colour: [0, 0, 1] },
  ])("draws the stone in the colour its normal map's blue channel of $blue names", ({ blue, colour }) => {
    expect.hasAssertions();

    const read = createStonePaintReader(createMaterial({ colors }), { layers: [], normal: createTexel(0, 0, blue) });

    expect(read(point)).toStrictEqual({ colour, glow: [0, 0, 0] });
  });

  test("draws a stone with no ramp in its own texture under its uncovered tint, and none of the ramp's colours", () => {
    expect.hasAssertions();

    const read = createStonePaintReader(
      createMaterial({ colors: { ...colors, _NoneCoverAreaTint: [0.5, 1, 1, 1] }, keywords: [] }),
      { diffuse: createTexel(255, 0, 255), layers: [], normal: createTexel(0, 0, 0) },
    );

    expect(read(point).colour).toStrictEqual([0.5, 0, 1]);
  });

  test("draws a layer over the stone at the share it keeps past its fade", () => {
    expect.hasAssertions();

    const read = createStonePaintReader(
      createMaterial({ colors, floats: { _DisFadeFar: 0.25, _DisFadeNear: 1, _EnableDistanceFadeRamp: 1 } }),
      { layers: [createTexel(0, 0, 255)], normal: createTexel(0, 0, 0) },
    );

    expect(read(point).colour).toStrictEqual([0.75, 0, 0.25]);
  });

  test("lets the ice's colour through where the stone is thick", () => {
    expect.hasAssertions();

    const read = createStonePaintReader(
      createMaterial({
        colors: { ...colors, _TransmissionColor_A: [0.5, 1, 0, 0], _TransmissionColor_B: [0.5, 1, 0, 0] },
        floats: { _AoRange: 1, _ThicknessRange: 0.5, _ThicknessSoft: 0.25, _ThicknessStrength: 1 },
        keywords: [RAMP_KEYWORD, "ENABLE_STONE_TRANSMISSION_ON"],
      }),
      { layers: [], normal: createTexel(0, 0, 0), thickness: createTexel(255, 0, 0) },
    );

    expect(read(point).colour).toStrictEqual([0.5, 1, 0]);
  });

  test.each([
    { colour: snow, title: "a face that looks up", up: 1, vertexColour: [1, 1, 1, 1] },
    { colour: [1, 0, 0], title: "a face that looks down", up: -1, vertexColour: [1, 1, 1, 1] },
    { colour: [1, 0, 0], title: "a face its vertices bar the snow from", up: 1, vertexColour: [1, 1, 0, 1] },
  ])("draws $title in $colour", ({ colour, up, vertexColour }) => {
    expect.hasAssertions();

    const read = createStonePaintReader(createMaterial({ colors, floats: coverFloats }), {
      layers: [],
      normal: createTexel(0, 0, 0),
    });

    expect(read({ ...point, up, vertexColour }).colour).toStrictEqual(colour);
  });

  test("tints a stone toward the ground as far as its cover goes, before any snow shows on it", () => {
    expect.hasAssertions();

    // Painted for three quarters, which the cover's easing makes a little over a quarter, where no snow shows yet
    const read = createStonePaintReader(
      createMaterial({
        colors,
        floats: { ...coverFloats, _HeightBlendSpread: 9.1 },
        keywords: [RAMP_KEYWORD, "ENABLE_TERRAIN_TINT_ON"],
      }),
      { layers: [], normal: createTexel(0, 0, 0) },
    );
    const { colour } = read({ ...point, vertexColour: [1, 1, 0.75, 1] });

    expect(colour.map((value) => Number(value.toFixed(3)))).toStrictEqual([0.828, 0.094, 0.094]);
  });
});
