import type { CrystalTextures } from "#src/models/genshinAssets/fit/CrystalTextures";
import type { SurfacePaint } from "#src/models/genshinAssets/fit/SurfacePaint";
import type { SurfacePoint } from "#src/models/genshinAssets/fit/SurfacePoint";
import type { Vector } from "#src/models/shared/Vector";
import type { SceneMaterial } from "genshin-engine";

import { BuildingShaderProperty } from "#src/models/genshinAssets/fit/BuildingShaderProperty";
import { CrystalShaderProperty } from "#src/models/genshinAssets/fit/CrystalShaderProperty";
import { computeCubeLight } from "#src/services/genshinAssets/fit/computeCubeLight";
import { DEEP_ICE_KEYWORD, NONE } from "#src/services/genshinAssets/fit/constants";
import { createIceReader } from "#src/services/genshinAssets/fit/createIceReader";
import { getChannelShare } from "#src/services/genshinAssets/fit/getChannelShare";
import { getMainColour } from "#src/services/genshinAssets/fit/getMainColour";
import { sampleChannels } from "#src/services/genshinAssets/fit/sampleChannels";
import { mapVector } from "#src/services/shared/mapVector";
import { takeOne } from "@esposter/shared";
import { MathUtils } from "three";

const CUBE_KEYWORD = "ENABLE_MAGIC_CUBE_MAP_ON";
const EMISSION_KEYWORD = "ENABLE_MAGIC_EMISSION_ON";
const MASK_KEYWORD = "ENABLE_MAGIC_GLOBAL_TEXTURE_ON";
const RIM_KEYWORD = "ENABLE_RIM_GLOW_ON";
const SNOW_LAYER_KEYWORD = "ENABLE_SECOND_TEX_ON_COPYID_1";
// How the ice under a crystal's surface is drawn: in place of its paint, added to it, or as light of its own
const REPLACING_BLEND = 0;
const ADDING_BLEND = 1;
const GLOWING_BLEND = 2;
// The light a crystal, a block of ice or a lamp's glass gives off at every hour, as the game's programs compute it over
// The paint of its surface, each term only where the material's keywords draw it: its ice, passing into its rim's glow
// Toward its edges, and its emission over both where its surface's mask says, all tinted by its paint as far as the
// Material says and only as its vertices are painted for it. A lamp's glass has the rim alone. Ice may be drawn into
// The paint instead, the paint may be dimmed by a cube map seen through it, and it may be lost where the crystal
// Shines. Undefined for a material that draws none of them
export const createShineReader = (
  material: Pick<SceneMaterial, "colors" | "floats" | "keywords">,
  textures: CrystalTextures,
):
  | ((
      point: Pick<SurfacePoint, "uv" | "vertexColour">,
      colour: Readonly<Vector>,
    ) => Pick<SurfacePaint, "colour" | "shine">)
  | undefined => {
  const { colors, floats, keywords } = material;
  const getFloat = (property: BuildingShaderProperty | CrystalShaderProperty, fallback = 0): number =>
    floats[property] ?? fallback;
  const isEmitting = keywords.includes(EMISSION_KEYWORD);
  const isRimmed = keywords.includes(RIM_KEYWORD);
  const readIce = createIceReader(material, textures);
  const cube = keywords.includes(CUBE_KEYWORD) ? textures.cube : undefined;
  if (!(cube || isEmitting || isRimmed || readIce)) return undefined;
  const cubeLight = cube ? computeCubeLight(cube, getFloat(CrystalShaderProperty.CubeMaxLight, 1)) : 1;
  const iceBlend = keywords.includes(DEEP_ICE_KEYWORD)
    ? getFloat(CrystalShaderProperty.IceBlend, REPLACING_BLEND)
    : GLOWING_BLEND;
  const mainColour = getMainColour(material);
  const emissionColor = colors[CrystalShaderProperty.EmissionColor] ?? NONE;
  const rimColor = colors[CrystalShaderProperty.RimColor] ?? NONE;
  const rimStrength = isRimmed ? getFloat(CrystalShaderProperty.RimStrength) : 0;
  const rimPower = getFloat(CrystalShaderProperty.RimPower, 1);
  const rimVertexMask = colors[CrystalShaderProperty.RimVertexMask] ?? NONE;
  // A crystal's rim is masked by its own mask, and that of a lamp with snow over it by its surface's
  const surfaceMask = keywords.includes(SNOW_LAYER_KEYWORD) ? textures.mask : undefined;
  const rimMask = keywords.includes(MASK_KEYWORD) ? textures.layerMask : surfaceMask;
  const channelProperty = isEmitting ? CrystalShaderProperty.EmissionChannel : BuildingShaderProperty.EmissionChannel;
  return ({ uv, vertexColour }, colour) => {
    const ice = readIce?.(uv) ?? { colour: NONE, share: 0 };
    const isPainted = iceBlend !== GLOWING_BLEND;
    const mask = sampleChannels(textures.layerMask, uv);
    const cubeShare = MathUtils.lerp(
      1,
      cubeLight,
      getChannelShare(mask, getFloat(CrystalShaderProperty.CubeMaskChannel)),
    );
    const toPaint = (channel: 0 | 1 | 2): number => {
      if (!isPainted) return colour[channel];
      return iceBlend === ADDING_BLEND
        ? colour[channel] + ice.colour[channel] * ice.share
        : MathUtils.lerp(colour[channel], ice.colour[channel], MathUtils.clamp(ice.share, 0, 1));
    };
    const paint = mapVector((channel) => toPaint(channel) * cubeShare);
    const iceShare = isPainted ? 0 : ice.share;
    const painted = vertexColour.reduce((sum, value, channel) => sum + value * (rimVertexMask[channel] ?? 0), 0);
    const rimShare =
      MathUtils.lerp(1, painted, getFloat(CrystalShaderProperty.RimVertexShare)) *
      getChannelShare(sampleChannels(rimMask, uv), getFloat(CrystalShaderProperty.RimMaskChannel));
    const emission = isEmitting
      ? (sampleChannels(textures.mask, uv)?.[3] ?? 1) * getFloat(CrystalShaderProperty.EmissionStrength)
      : 0;
    const channelShare = getChannelShare(vertexColour, getFloat(channelProperty));
    const toShown = (channel: number, light: number): number =>
      (light + takeOne(emissionColor, channel) * emission) *
      channelShare *
      // The paint already holds the main colour, which the part of the light it does not tint takes by itself
      MathUtils.lerp(
        takeOne(mainColour, channel),
        takeOne(paint, channel),
        isEmitting ? getFloat(CrystalShaderProperty.EmissionPaintShare) : 0,
      );
    const toIceLight = (channel: number): number => takeOne(ice.colour, channel) * iceShare;
    const shine = {
      color: mapVector((channel) => toShown(channel, toIceLight(channel))),
      rimColor: mapVector((channel) =>
        toShown(channel, MathUtils.lerp(toIceLight(channel), takeOne(rimColor, channel) * rimStrength, rimShare)),
      ),
      rimPower,
    };
    const isShining = [...shine.color, ...shine.rimColor].some((light) => light > 0);
    const paintShare = isShining ? 1 - getFloat(CrystalShaderProperty.PaintLoss) : 1;
    return { colour: mapVector((channel) => paint[channel] * paintShare), ...(isShining && { shine }) };
  };
};
