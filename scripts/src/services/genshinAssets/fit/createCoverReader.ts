import type { CoverLayer } from "#src/models/genshinAssets/fit/CoverLayer";
import type { CoverTextures } from "#src/models/genshinAssets/fit/CoverTextures";
import type { SurfacePoint } from "#src/models/genshinAssets/fit/SurfacePoint";
import type { Vector } from "#src/models/shared/Vector";
import type { SceneMaterial } from "genshin-engine";

import { BuildingShaderProperty } from "#src/models/genshinAssets/fit/BuildingShaderProperty";
import { WHITE } from "#src/services/genshinAssets/fit/constants";
import { createCoverMaskReader } from "#src/services/genshinAssets/fit/createCoverMaskReader";
import { createHeightBlend } from "#src/services/genshinAssets/fit/createHeightBlend";
import { createTiling } from "#src/services/genshinAssets/fit/createTiling";
import { getSurfaceHeight } from "#src/services/genshinAssets/fit/getSurfaceHeight";
import { sampleLinearTexture } from "#src/services/genshinAssets/fit/sampleLinearTexture";
import { createDiffuseTint } from "#src/services/genshinAssets/palette/createDiffuseTint";
import { mapVector } from "#src/services/shared/mapVector";
import { takeOne } from "@esposter/shared";
import { MathUtils } from "three";

// The blend source that turns the vertices' colour into an edge along the two layers' heights. A source below it is how
// Much of the vertices' colour is read rather than the cover's own height
const HEIGHT_BLEND = 2;
// The method that multiplies a cover by what it lies on, where any other lays it over
const MULTIPLY_BLEND = 1;
// One layer laid over a material's surface: the colour shown at a point whose paint and height so far are given, and
// The share of it the layer hides. That share is as the vertices are painted for it, or as the layer's own height says,
// Turned over where its material says so, and only as far as the material's mask lets it. A layer whose texture its
// Material does not name is its tint alone, since the game's shaders draw such a one white
export const createCoverReader = (
  material: Pick<SceneMaterial, "colors" | "floats">,
  { blend, layer }: CoverLayer,
  { mask, texture }: CoverTextures,
): ((point: SurfacePoint, colour: Readonly<Vector>, height: number) => { colour: Vector; share: number }) => {
  const getBlendFloat = (property: BuildingShaderProperty, fallback = 0): number =>
    material.floats[`${property}${blend}`] ?? fallback;
  const channel = getBlendFloat(BuildingShaderProperty.BlendChannel);
  const source = getBlendFloat(BuildingShaderProperty.BlendSource);
  const isInverted = Boolean(getBlendFloat(BuildingShaderProperty.BlendInversion));
  const isMultiplied = getBlendFloat(BuildingShaderProperty.BlendMethod) === MULTIPLY_BLEND;
  const blendShare = getBlendFloat(BuildingShaderProperty.BlendShare, 1);
  const blendHeights = createHeightBlend({
    contrast: getBlendFloat(BuildingShaderProperty.HeightContrast),
    inversion: getBlendFloat(BuildingShaderProperty.HeightInversion),
    offset: getBlendFloat(BuildingShaderProperty.HeightOffset),
    spread: getBlendFloat(BuildingShaderProperty.HeightSpread),
  });
  const readMaskShare = createCoverMaskReader(material);
  const getTint = createDiffuseTint(material, layer);
  const toTiled = createTiling(material, layer);
  const getBlendValue = (value: number): number => (isInverted ? 1 - value : value);
  return (point, colour, height) => {
    const uv = toTiled(point.uv);
    const coverHeight = getSurfaceHeight(mask, uv);
    const painted = getBlendValue(point.vertexColour[channel] ?? 1);
    const blended =
      source === HEIGHT_BLEND
        ? blendHeights(painted, height, coverHeight)
        : MathUtils.lerp(getBlendValue(coverHeight), painted, source);
    const share = blended * (readMaskShare?.(point) ?? 1) * blendShare;
    if (share <= 0) return { colour: [...colour], share: 0 };
    const sample = texture ? sampleLinearTexture(texture, uv) : { colour: WHITE, coverage: 1 };
    const tint = getTint(sample.coverage);
    return {
      colour: mapVector((index) => {
        const laid = takeOne(sample.colour, index) * takeOne(tint, index);
        const shown = isMultiplied ? laid * takeOne(colour, index) : laid;
        return MathUtils.lerp(takeOne(colour, index), shown, share);
      }),
      share,
    };
  };
};
