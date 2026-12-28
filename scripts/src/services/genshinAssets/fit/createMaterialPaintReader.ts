import type { MaterialTextures } from "#src/models/genshinAssets/fit/MaterialTextures";
import type { PartSource } from "#src/models/genshinAssets/fit/PartSource";
import type { SurfacePaint } from "#src/models/genshinAssets/fit/SurfacePaint";
import type { SurfacePoint } from "#src/models/genshinAssets/fit/SurfacePoint";
import type { Texture } from "#src/models/genshinAssets/fit/Texture";
import type { Vector } from "#src/models/shared/Vector";
import type { SceneMaterial } from "genshin-engine";

import { BuildingShaderProperty } from "#src/models/genshinAssets/fit/BuildingShaderProperty";
import { computeMeanTexel } from "#src/services/genshinAssets/fit/computeMeanTexel";
import { createCoverMaskReader } from "#src/services/genshinAssets/fit/createCoverMaskReader";
import { createHeightBlend } from "#src/services/genshinAssets/fit/createHeightBlend";
import { sampleSurfaceTexture } from "#src/services/genshinAssets/fit/sampleSurfaceTexture";
import { createDiffuseTint } from "#src/services/genshinAssets/palette/createDiffuseTint";
import { MAIN_COLOUR_PROPERTY, MAIN_TEXTURE_SLOT } from "#src/services/genshinAssets/shared/constants";
import { BYTE } from "#src/services/shared/constants";
import { mapVector } from "#src/services/shared/mapVector";
import { toLinear } from "#src/services/shared/toLinear";
import { takeOne } from "@esposter/shared";
import { MathUtils } from "three";

// The blend source that turns the vertices' colour into an edge along the two layers' heights. A source below it is how
// Much of the vertices' colour is read rather than the cover's own height
const HEIGHT_BLEND = 2;
// The method that multiplies a cover by what it lies on, where any other lays it over
const MULTIPLY_BLEND = 1;
// The share of a room's light its window shows. Provisional: set so the Central Station's windows read as bright as the
// Reference's at night
const ROOM_LIGHT_SHARE = 0.4;
// Midnight on the ramp a room is tinted by through the day, the hour its windows are read at
const MIDNIGHT_UV: readonly [number, number] = [0, 0.5];
// The most of a point its cover may hide for the paint under it to be what shows
const MAX_BARE_COVER_SHARE = 0.1;
const WHITE: Vector = [1, 1, 1];
const NONE: Vector = [0, 0, 0];
const multiply = (first: Readonly<Vector>, second: Readonly<Vector>): Vector =>
  mapVector((channel) => takeOne(first, channel) * takeOne(second, channel));
const sample = (texture: Texture, uv: readonly [number, number]): { colour: Vector; coverage: number } => {
  const { colour, coverage } = sampleSurfaceTexture(texture, uv);
  return { colour: mapVector((channel) => toLinear(takeOne(colour, channel) / BYTE)), coverage };
};
// How high a layer stands at a point, by its mask's blue, and 0 where it has no mask
const getHeight = (mask: Texture | undefined, uv: readonly [number, number]): number =>
  mask ? sampleSurfaceTexture(mask, uv).colour[2] / BYTE : 0;
// Where a point of a sheet's falls on it, and the quadrant it falls in, named as its tint is, by its column and its row
// From the top
const toSheet = (uv: readonly [number, number]): { quadrant: string; sheetUv: readonly [number, number] } => {
  const [column, row] = [uv[0] > 0 ? 1 : 0, uv[1] > 0 ? 0 : 1];
  const [u, v] = [uv[0] - Math.floor(uv[0]), uv[1] - Math.floor(uv[1])];
  return { quadrant: `${column}${row}`, sheetUv: [(column + u) / 2, (1 - row + v) / 2] };
};
// The names of the textures a part's material paints its surface with, by their exported files. A material with no
// Texture of its own, such as a window's, whose one texture is the dirt on it, is drawn in its main colour alone
export const getMaterialTextureNames = ({
  textures,
}: SceneMaterial): Record<keyof MaterialTextures, string | undefined> => {
  const layered = textures[BuildingShaderProperty.LayeredDiffuseTexture]?.name;
  const diffuse = textures[BuildingShaderProperty.DiffuseTexture]?.name;
  return {
    base: [layered, diffuse, textures[MAIN_TEXTURE_SLOT]?.name].find(Boolean),
    cover: layered && diffuse,
    coverMask: layered && textures[BuildingShaderProperty.DetailMask]?.name,
    mask: layered
      ? textures[BuildingShaderProperty.LayeredDetailMask]?.name
      : (textures[BuildingShaderProperty.DetailMask] ?? textures[BuildingShaderProperty.StatueEmissionMask])?.name,
    room: textures[BuildingShaderProperty.RoomTexture]?.name,
    roomTint: textures[BuildingShaderProperty.RoomTintTexture]?.name,
  };
};
// What a part's material draws at a point of its surface. Its own texture is drawn under the tint its shader reads,
// Which is the building shader's own (`createDiffuseTint`) or, for any other, the material's main colour. A layered
// Material's texture is a sheet of four, the point's in the quadrant its coordinates' signs name, right of the sheet
// Where the first is positive and the upper half where the second is, tiled within it and under that quadrant's own
// Tint. The layer over it, Snezhnaya's snow, covers the share the shader blends it at. A lamp or a window glows where
// Its mask's alpha says, none through the snow over it. Its own paint takes the tint the game's far models give that
// Tile on this part, where they do
export const createMaterialPaintReader = (
  material: SceneMaterial,
  { base, cover, coverMask, mask, room, roomTint }: MaterialTextures,
  farTints: PartSource["farTints"] = {},
): ((point: SurfacePoint) => SurfacePaint) => {
  const { colors, floats, keywords, name, textures } = material;
  const [red = 1, green = 1, blue = 1] = colors[MAIN_COLOUR_PROPERTY] ?? [];
  // A pane lets the rest of the light through, into a room dark by day
  const opacity = 1 - (floats[BuildingShaderProperty.Transparency] ?? 0);
  const getDiffuseTint = createDiffuseTint(material);
  const isLayered = Boolean(textures[BuildingShaderProperty.LayeredDiffuseTexture]);
  const isSheet = isLayered && keywords.includes("ENABLE_UVXYPATTERN_ON");
  const isDiffuse = Boolean(textures[BuildingShaderProperty.DiffuseTexture]);
  const blendChannel = floats[BuildingShaderProperty.BlendChannel] ?? 0;
  const blendSource = floats[BuildingShaderProperty.BlendSource] ?? 0;
  const isInverted = Boolean(floats[BuildingShaderProperty.BlendInversion]);
  const readCoverMask = createCoverMaskReader(material);
  const blendHeights = createHeightBlend({
    contrast: floats[BuildingShaderProperty.HeightContrast] ?? 0,
    inversion: floats[BuildingShaderProperty.HeightInversion] ?? 0,
    offset: floats[BuildingShaderProperty.HeightOffset] ?? 0,
    spread: floats[BuildingShaderProperty.HeightSpread] ?? 0,
  });
  // A lit window shows its room through its glass, the room's picture in its midnight tint and under its own light, and
  // Any other lamp gives off its emission. A room whose picture its material does not name is taken for white
  const isRoom = keywords.includes("ENABLE_INTERIORLIGHT_ON");
  // A building has a switch of the statue's name too, over the emission its keyword draws, so a statue is told by its
  // Strength, which no other shader spells so
  const isStatue =
    BuildingShaderProperty.StatueEmissionStrength in floats && Boolean(floats[BuildingShaderProperty.StatueEmission]);
  const isGlowing =
    isRoom ||
    isStatue ||
    Boolean(floats[BuildingShaderProperty.EmissionType]) ||
    keywords.includes("ENABLE_SCENE_EMISSION");
  const roomLight =
    (floats[BuildingShaderProperty.RoomIntensity] ?? 0) *
    (floats[BuildingShaderProperty.RoomRange] ?? 0) ** 2 *
    (floats[BuildingShaderProperty.RoomNightShare] ?? 1) *
    ROOM_LIGHT_SHARE;
  const roomPictureColour = room ? computeMeanTexel(room).colour : WHITE;
  const roomTintColour = roomTint ? sample(roomTint, MIDNIGHT_UV).colour : NONE;
  const roomColour = mapVector(
    (channel) =>
      takeOne(roomPictureColour, channel) *
      (takeOne(roomTintColour, channel) + (colors[BuildingShaderProperty.RoomColor]?.[channel] ?? 0) * roomLight) *
      (floats[BuildingShaderProperty.RoomBrightness] ?? 1),
  );
  const emissionStrength =
    floats[isStatue ? BuildingShaderProperty.StatueEmissionStrength : BuildingShaderProperty.EmissionStrength] ?? 1;
  const glow = isRoom
    ? multiply(roomColour, [red, green, blue])
    : mapVector((channel) => (colors[BuildingShaderProperty.EmissionColor]?.[channel] ?? 0) * emissionStrength);
  // At this mode the game's own far model of the palace is untinted wherever the sheet is opaque
  const isTintMaskInverted = Boolean(floats[BuildingShaderProperty.LayeredTintMaskMode]);
  const getSheetTint = (quadrant: string, coverage: number): Vector => {
    const [tintRed, tintGreen, tintBlue, tintAlpha] = colors[
      `${BuildingShaderProperty.LayeredTintPrefix}${quadrant}`
    ] ?? [1, 1, 1, 1];
    const isMasked = colors[BuildingShaderProperty.LayeredTintMasks]?.[Number.parseInt(quadrant, 2)] === 1;
    const share = isMasked ? tintAlpha * (isTintMaskInverted ? 1 - coverage : coverage) : 1;
    return [1 + share * (tintRed - 1), 1 + share * (tintGreen - 1), 1 + share * (tintBlue - 1)];
  };
  const getBlendValue = (value: number): number => (isInverted ? 1 - value : value);
  // The share of a point its cover hides: as its vertices are painted for it, or as its own height says, turned over
  // Where its material says so, and only as far as its mask lets it
  const getCoverShare = (point: SurfacePoint, sheetUv: readonly [number, number]): number => {
    const painted = getBlendValue(point.vertexColour[blendChannel] ?? 1);
    const height = getHeight(coverMask, point.uv);
    const blended =
      blendSource === HEIGHT_BLEND
        ? blendHeights(painted, getHeight(mask, sheetUv), height)
        : MathUtils.lerp(getBlendValue(height), painted, blendSource);
    return blended * (readCoverMask?.(point) ?? 1) * (floats[BuildingShaderProperty.BlendShare] ?? 1);
  };
  return (point) => {
    const { quadrant, sheetUv } = isSheet ? toSheet(point.uv) : { quadrant: "", sheetUv: point.uv };
    let colour: Vector = [red * opacity, green * opacity, blue * opacity];
    if (base) {
      const baseSample = sample(base, sheetUv);
      let tint: Vector = [red, green, blue];
      if (isSheet) tint = getSheetTint(quadrant, baseSample.coverage);
      else if (isLayered) tint = WHITE;
      else if (isDiffuse) tint = getDiffuseTint(baseSample.coverage);
      colour = multiply(baseSample.colour, tint);
    }
    const tile = `${name}/${quadrant}`;
    const farTint = farTints[tile];
    if (farTint) colour = multiply(colour, farTint);
    const coverShare = cover ? getCoverShare(point, sheetUv) : 0;
    if (cover && coverShare > 0) {
      const coverSample = sample(cover, point.uv);
      const laidColour = multiply(coverSample.colour, getDiffuseTint(coverSample.coverage));
      const coverColour =
        floats[BuildingShaderProperty.BlendMethod] === MULTIPLY_BLEND ? multiply(laidColour, colour) : laidColour;
      colour = mapVector((channel) =>
        MathUtils.lerp(takeOne(colour, channel), takeOne(coverColour, channel), coverShare),
      );
    }
    const shownTile = coverShare < MAX_BARE_COVER_SHARE ? tile : undefined;
    if (!isGlowing) return { colour, glow: NONE, tile: shownTile };
    const maskShare = mask ? sampleSurfaceTexture(mask, sheetUv).coverage : 1;
    return {
      colour,
      glow: mapVector((channel) => takeOne(glow, channel) * maskShare * (1 - coverShare)),
      tile: shownTile,
    };
  };
};
