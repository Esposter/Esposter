import type { CrystalTextures } from "#src/models/genshinAssets/fit/CrystalTextures";
import type { Vector } from "#src/models/shared/Vector";
import type { SceneMaterial } from "genshin-engine";

import { CrystalShaderProperty } from "#src/models/genshinAssets/fit/CrystalShaderProperty";
import { computeMeanChannel } from "#src/services/genshinAssets/fit/computeMeanChannel";
import { DEEP_ICE_KEYWORD, NONE, WHITE } from "#src/services/genshinAssets/fit/constants";
import { getChannelShare } from "#src/services/genshinAssets/fit/getChannelShare";
import { sampleChannels } from "#src/services/genshinAssets/fit/sampleChannels";
import { mapVector } from "#src/services/shared/mapVector";
import { takeOne } from "@esposter/shared";
import { MathUtils } from "three";

const DRIFTING_ICE_KEYWORD = "ENABLE_BASE_TEX_LITE_ON";
const mix = (dark: readonly number[], light: readonly number[], share: number): Vector =>
  mapVector((index) => MathUtils.lerp(takeOne(dark, index), takeOne(light, index), share));
// The ice under a crystal's surface at a point: its colour, and how much of it the crystal's mask lets show. Its layers
// Drift over the crystal or lie under it at a depth, so each is taken at its texture's mean. Undefined for a material
// That names neither form of them
export const createIceReader = (
  { colors, floats, keywords }: Pick<SceneMaterial, "colors" | "floats" | "keywords">,
  { firstLayer, ice, layerMask, secondLayer }: CrystalTextures,
): ((uv: readonly [number, number]) => { colour: Vector; share: number }) | undefined => {
  if (keywords.includes(DEEP_ICE_KEYWORD)) {
    const readLayer = (
      channelProperty: CrystalShaderProperty,
      darkProperty: CrystalShaderProperty,
      lightProperty: CrystalShaderProperty,
    ): Vector => {
      const channel = floats[channelProperty] ?? 0;
      const lightShare = ice && channel ? computeMeanChannel(ice, channel - 1) : 1;
      return mix(colors[darkProperty] ?? NONE, colors[lightProperty] ?? WHITE, lightShare);
    };
    const shallow = readLayer(
      CrystalShaderProperty.ShallowChannel,
      CrystalShaderProperty.ShallowDarkColor,
      CrystalShaderProperty.ShallowColor,
    );
    const deep = floats[CrystalShaderProperty.DeepLayer]
      ? readLayer(
          CrystalShaderProperty.DeepChannel,
          CrystalShaderProperty.DeepDarkColor,
          CrystalShaderProperty.DeepColor,
        )
      : NONE;
    const colour = mapVector((index) => shallow[index] + deep[index]);
    const strength = floats[CrystalShaderProperty.IceStrength] ?? 1;
    const channel = floats[CrystalShaderProperty.IceMaskChannel] ?? 0;
    return (uv) => ({ colour, share: getChannelShare(sampleChannels(layerMask, uv), channel) * strength });
  }
  if (!(keywords.includes(DRIFTING_ICE_KEYWORD) && firstLayer && secondLayer)) return undefined;
  const readLayer = (texture: typeof firstLayer, suffix = ""): Vector => {
    const channel = (floats[`${CrystalShaderProperty.LayerChannel}${suffix}`] ?? 1) - 1;
    const tintScale = floats[`${CrystalShaderProperty.LayerTintScale}${suffix}`] ?? 1;
    const lightShare = MathUtils.clamp(computeMeanChannel(texture, channel) * tintScale, 0, 1);
    const [layerColor, darkTint, lightTint] = [
      CrystalShaderProperty.LayerColor,
      CrystalShaderProperty.LayerDarkTint,
      CrystalShaderProperty.LayerLightTint,
    ].map((name) => colors[`${name}${suffix}`] ?? WHITE);
    const tint = mix(darkTint ?? WHITE, lightTint ?? WHITE, lightShare);
    return mapVector((index) => takeOne(layerColor ?? WHITE, index) * tint[index]);
  };
  const firstColour = readLayer(firstLayer);
  const secondColour = readLayer(secondLayer, CrystalShaderProperty.SecondLayer);
  return (uv) => {
    const [, firstShare, secondShare] = sampleChannels(layerMask, uv) ?? [1, 1, 1, 1];
    return {
      colour: mapVector((index) => firstColour[index] * firstShare + secondColour[index] * secondShare),
      share: 1,
    };
  };
};
