import type { StoneTextures } from "#src/models/genshinAssets/fit/StoneTextures";
import type { SurfacePaint } from "#src/models/genshinAssets/fit/SurfacePaint";
import type { SurfacePoint } from "#src/models/genshinAssets/fit/SurfacePoint";
import type { Vector } from "#src/models/shared/Vector";
import type { SceneMaterial } from "genshin-engine";

import { StoneShaderProperty } from "#src/models/genshinAssets/fit/StoneShaderProperty";
import { createCoverMaskReader } from "#src/services/genshinAssets/fit/createCoverMaskReader";
import { createHeightBlend } from "#src/services/genshinAssets/fit/createHeightBlend";
import { sampleSurfaceTexture } from "#src/services/genshinAssets/fit/sampleSurfaceTexture";
import { MAIN_COLOUR_PROPERTY } from "#src/services/genshinAssets/shared/constants";
import { BYTE } from "#src/services/shared/constants";
import { mapVector } from "#src/services/shared/mapVector";
import { toLinear } from "#src/services/shared/toLinear";
import { takeOne } from "@esposter/shared";
import { MathUtils } from "three";

// The two layers the shader draws over its stone, each by its texture, that texture's tiling, and the suffix its values
// Are named with, which runs one behind its texture's
export const STONE_LAYERS = [
  { suffix: "", texture: "_StoneDiffuse_CopyID_1", tiling: "_TexST_CopyID_1" },
  { suffix: "_CopyID_1", texture: "_StoneDiffuse_CopyID_2", tiling: "_TexST_CopyID_2" },
] as const;
// The shader's own snow, in linear light
const SNOW_ALBEDO = 0.353;
// How a layer's texture meets the stone under it: the darker of the two, or their product at this gain
const DARKER_BLEND = 1;
const MULTIPLY_BLEND = 2;
const MULTIPLY_GAIN = 4;
// The weights the shader reads a colour's luminance by, in the order of its channels
const LUMINANCE_WEIGHTS: Vector = [0.0397, 0.458, 0.0061];
const WHITE: Vector = [1, 1, 1];
const NONE: Vector = [0, 0, 0];
const mix = (from: Readonly<Vector>, to: Readonly<Vector>, share: number): Vector =>
  mapVector((channel) => MathUtils.lerp(takeOne(from, channel), takeOne(to, channel), share));
const computeLuminance = (colour: Readonly<Vector>): number =>
  colour.reduce((sum, value, channel) => sum + value * takeOne(LUMINANCE_WEIGHTS, channel), 0);
const toCorner = ([x, y]: readonly [number, number], tiling: readonly number[] = [1, 1, 0, 0]): [number, number] => [
  x * takeOne(tiling, 0) + takeOne(tiling, 2),
  y * takeOne(tiling, 1) + takeOne(tiling, 3),
];
// What a stone shader's material draws at a point of its surface, as the program the game compiles for it computes it,
// Seen from past the distance its layers fade over. The stone is one of three colours by its normal map, under the
// Layers its material draws over it. Where it is thin, or its hollows are open, it takes the ice's colours, which let
// Light through. Snow lies over that on the faces that look up, as far as the vertices' colour lets it. The light the
// Ice gives off of its own, and the snow's glitter, are not read
export const createStonePaintReader = (
  material: SceneMaterial,
  { layers, normal, thickness }: StoneTextures,
): ((point: SurfacePoint) => SurfacePaint) => {
  const { colors, floats, keywords } = material;
  const getFloat = (name: string, fallback = 0): number => floats[name] ?? fallback;
  const getColour = (name: string, fallback: Vector = WHITE): Vector => {
    const [red, green, blue] = colors[name] ?? fallback;
    return [red, green, blue];
  };
  const [dark, base, light] = [
    getColour(StoneShaderProperty.DarkColor),
    getColour(StoneShaderProperty.BaseColor),
    getColour(StoneShaderProperty.LightColor),
  ];
  // The shader's other colours are linear as they are saved, and the ice's are not
  const getIceColour = (letter: string): Vector => {
    const colour = getColour(`${StoneShaderProperty.IceColorPrefix}${letter}`);
    return mapVector((channel) => toLinear(colour[channel]));
  };
  const [thinIce, thickIce, shallowIce, deepIce] = [
    getIceColour("A"),
    getIceColour("B"),
    getIceColour("C"),
    getIceColour("D"),
  ];
  const isIce = keywords.includes("ENABLE_STONE_TRANSMISSION_ON");
  const iceShare = 1 - MathUtils.clamp(getFloat(StoneShaderProperty.IceHeightBlend), 0, 1);
  const tint = getColour(MAIN_COLOUR_PROPERTY);
  const uncoveredTint = getColour(StoneShaderProperty.UncoveredTint);
  const coverTint = getColour(StoneShaderProperty.CoverTint);
  const readCoverMask = createCoverMaskReader(material);
  const blendHeights = createHeightBlend({
    contrast: getFloat(StoneShaderProperty.HeightContrast),
    inversion: getFloat(StoneShaderProperty.HeightInversion),
    offset: getFloat(StoneShaderProperty.HeightOffset),
    spread: getFloat(StoneShaderProperty.HeightSpread),
  });
  const getLayered = (stone: Vector, { uv, vertexColour }: SurfacePoint): Vector =>
    STONE_LAYERS.reduce<Vector>((colour, { suffix, tiling }, index) => {
      const layer = layers[index];
      if (!layer || !getFloat(`_EnableDistanceFadeRamp${suffix}`)) return colour;
      const { colour: texel } = sampleSurfaceTexture(layer, toCorner(uv, colors[tiling]));
      const drawn = mapVector((channel) => toLinear(texel[channel] / BYTE));
      const blend = getFloat(`_StoneAlbedoBlendType${suffix}`);
      let blended: Vector = drawn;
      if (blend === MULTIPLY_BLEND) blended = mapVector((channel) => drawn[channel] * colour[channel] * MULTIPLY_GAIN);
      else if (blend === DARKER_BLEND) blended = computeLuminance(drawn) < computeLuminance(colour) ? drawn : colour;
      const farShare = Math.min(getFloat(`_DisFadeNear${suffix}`), Math.max(getFloat(`_DisFadeFar${suffix}`), 0));
      const painted = vertexColour[getFloat(`_StoneVertColorChannel${suffix}`)] ?? 1;
      return mix(colour, blended, farShare * (1 + getFloat(`_StoneVertColAffectType${suffix}`) * (painted - 1)));
    }, stone);
  const getIced = (stone: Vector, thicknessShare: number): Vector => {
    const read = (
      value: number,
      range: StoneShaderProperty,
      softness: StoneShaderProperty,
      strength: StoneShaderProperty,
      offset = 0,
    ): number => {
      const middle = getFloat(range) - offset;
      const soft = getFloat(softness);
      const share = MathUtils.smoothstep(value, middle - soft, middle + soft) * getFloat(strength);
      return MathUtils.clamp(share, 0, 1) * iceShare;
    };
    const { AoColorOffset, AoRange, AoSoftness, AoStrength } = StoneShaderProperty;
    const { ThicknessColorOffset, ThicknessRange, ThicknessSoftness, ThicknessStrength } = StoneShaderProperty;
    const readThickness = (offset?: number) =>
      read(thicknessShare, ThicknessRange, ThicknessSoftness, ThicknessStrength, offset);
    const readHollow = (offset?: number) => read(1 - thicknessShare, AoRange, AoSoftness, AoStrength, offset);
    const body = mix(thinIce, thickIce, readThickness(getFloat(ThicknessColorOffset)));
    const hollow = mix(shallowIce, deepIce, readHollow(getFloat(AoColorOffset)));
    const iced = mix(mix(stone, body, readThickness()), hollow, readHollow());
    return mix(iced, stone, getFloat(StoneShaderProperty.IceBlend));
  };
  // The share of a point its snow covers. The shader scatters the snow's edge by dither, so what shows is the part of
  // The dither its cover passes
  const getCoverShare = (point: SurfacePoint): number => {
    const cover = readCoverMask ? blendHeights(readCoverMask(point)) : 0;
    return cover < 1 ? MathUtils.clamp((cover - 1 / 2) / (1 - cover), 0, 1) : 1;
  };
  return (point) => {
    const { colour: normalTexel, coverage } = normal
      ? sampleSurfaceTexture(normal, toCorner(point.uv, colors[StoneShaderProperty.NormalTiling]))
      : { colour: mapVector(() => BYTE / 2), coverage: 1 };
    const ramp = (2 * normalTexel[2]) / BYTE;
    const stone = getLayered(ramp < 1 ? mix(dark, base, ramp) : mix(base, light, ramp - 1), point);
    const thicknessShare = thickness ? sampleSurfaceTexture(thickness, point.uv).colour[0] / BYTE : coverage;
    const bare = isIce ? getIced(stone, thicknessShare) : stone;
    const coverShare = getCoverShare(point);
    return {
      colour: mapVector(
        (channel) =>
          MathUtils.lerp(bare[channel] * uncoveredTint[channel], SNOW_ALBEDO * coverTint[channel], coverShare) *
          tint[channel],
      ),
      glow: NONE,
    };
  };
};
