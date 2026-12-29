import type { StoneTextures } from "#src/models/genshinAssets/fit/StoneTextures";
import type { SurfacePaint } from "#src/models/genshinAssets/fit/SurfacePaint";
import type { SurfacePoint } from "#src/models/genshinAssets/fit/SurfacePoint";
import type { Vector } from "#src/models/shared/Vector";
import type { SceneMaterial } from "genshin-engine";

import { StoneShaderProperty } from "#src/models/genshinAssets/fit/StoneShaderProperty";
import { NONE, WHITE } from "#src/services/genshinAssets/fit/constants";
import { createCoverMaskReader } from "#src/services/genshinAssets/fit/createCoverMaskReader";
import { createHeightBlend } from "#src/services/genshinAssets/fit/createHeightBlend";
import { sampleSurfaceTexture } from "#src/services/genshinAssets/fit/sampleSurfaceTexture";
import { MAIN_COLOUR_PROPERTY } from "#src/services/genshinAssets/shared/constants";
import { BYTE } from "#src/services/shared/constants";
import { mapVector } from "#src/services/shared/mapVector";
import { mixVectors } from "#src/services/shared/mixVectors";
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
// The ground's colour, which the game lays under the edge of a stone's snow from a map of the ground round the camera.
// Provisional: that map is drawn as the game runs, so the ground is taken to lie under snow
const GROUND_TINT: Vector = [SNOW_ALBEDO, SNOW_ALBEDO, SNOW_ALBEDO];
// How a layer's texture meets the stone under it: the darker of the two, or their product at this gain
const DARKER_BLEND = 1;
const MULTIPLY_BLEND = 2;
const MULTIPLY_GAIN = 4;
// The weights the shader reads a colour's luminance by, in the order of its channels
const LUMINANCE_WEIGHTS: Vector = [0.0397, 0.458, 0.0061];
const computeLuminance = (colour: Readonly<Vector>): number =>
  colour.reduce((sum, value, channel) => sum + value * takeOne(LUMINANCE_WEIGHTS, channel), 0);
const toCorner = ([x, y]: readonly [number, number], tiling: readonly number[] = [1, 1, 0, 0]): [number, number] => [
  x * takeOne(tiling, 0) + takeOne(tiling, 2),
  y * takeOne(tiling, 1) + takeOne(tiling, 3),
];
// The share of a point its snow hides. The shader scatters the snow's edge by dither, so what shows is the part of the
// Dither its cover passes
const getSnowShare = (cover: number): number => (cover < 1 ? MathUtils.clamp((cover - 1 / 2) / (1 - cover), 0, 1) : 1);
// What a stone shader's material draws at a point of its surface, as the program the game compiles for it computes it,
// Seen from past the distance its layers fade over. The stone is one of three colours by its normal map, or its own
// Texture's where its material leaves that ramp off, under the layers its material draws over it. Where it is thin, or
// Its hollows are open, it takes the ice's colours, which let light through. Snow lies over that on the faces that look
// Up, as far as the vertices' colour lets it. The light the ice gives off of its own, and the snow's glitter, are not
// Read
export const createStonePaintReader = (
  material: SceneMaterial,
  { diffuse, layers, normal, thickness }: StoneTextures,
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
  const [thinIce, thickIce, shallowIce, deepIce] = [
    getColour(`${StoneShaderProperty.IceColorPrefix}A`),
    getColour(`${StoneShaderProperty.IceColorPrefix}B`),
    getColour(`${StoneShaderProperty.IceColorPrefix}C`),
    getColour(`${StoneShaderProperty.IceColorPrefix}D`),
  ];
  const isRamp = keywords.includes("ENABLE_RAMP_DIFFUSE_AND_SMOOTHNESS_ON");
  const isGroundTinted = keywords.includes("ENABLE_TERRAIN_TINT_ON");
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
      return mixVectors(colour, blended, farShare * (1 + getFloat(`_StoneVertColAffectType${suffix}`) * (painted - 1)));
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
    const body = mixVectors(thinIce, thickIce, readThickness(getFloat(ThicknessColorOffset)));
    const hollow = mixVectors(shallowIce, deepIce, readHollow(getFloat(AoColorOffset)));
    const iced = mixVectors(mixVectors(stone, body, readThickness()), hollow, readHollow());
    return mixVectors(iced, stone, getFloat(StoneShaderProperty.IceBlend));
  };
  // The stone alone at a place of its texture: what its normal map's blue names between the three colours, or its own
  // Texture, white where its material names none
  const getStone = (corner: [number, number], blue: number): Vector => {
    if (!isRamp) {
      const texel = diffuse && sampleSurfaceTexture(diffuse, corner).colour;
      return texel ? mapVector((channel) => toLinear(texel[channel] / BYTE)) : WHITE;
    }
    const ramp = (2 * blue) / BYTE;
    return ramp < 1 ? mixVectors(dark, base, ramp) : mixVectors(base, light, ramp - 1);
  };
  // How far a point lies in its cover
  const getCover = (point: SurfacePoint): number => (readCoverMask ? blendHeights(readCoverMask(point)) : 0);
  return (point) => {
    const corner = toCorner(point.uv, colors[StoneShaderProperty.NormalTiling]);
    const { colour: normalTexel, coverage } = normal
      ? sampleSurfaceTexture(normal, corner)
      : { colour: mapVector(() => BYTE / 2), coverage: 1 };
    const stone = getLayered(getStone(corner, normalTexel[2]), point);
    const thicknessShare = thickness ? sampleSurfaceTexture(thickness, point.uv).colour[0] / BYTE : coverage;
    const iced = isIce ? getIced(stone, thicknessShare) : stone;
    const cover = getCover(point);
    const uncovered = mapVector((channel) => iced[channel] * uncoveredTint[channel]);
    const bare = isGroundTinted ? mixVectors(uncovered, GROUND_TINT, cover) : uncovered;
    const snowShare = getSnowShare(cover);
    return {
      colour: mapVector(
        (channel) => MathUtils.lerp(bare[channel], SNOW_ALBEDO * coverTint[channel], snowShare) * tint[channel],
      ),
      glow: NONE,
    };
  };
};
