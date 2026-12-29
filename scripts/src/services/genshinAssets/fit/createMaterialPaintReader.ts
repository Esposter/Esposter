import type { MaterialTextureNames } from "#src/models/genshinAssets/fit/MaterialTextureNames";
import type { MaterialTextures } from "#src/models/genshinAssets/fit/MaterialTextures";
import type { PartSource } from "#src/models/genshinAssets/fit/PartSource";
import type { SurfacePaint } from "#src/models/genshinAssets/fit/SurfacePaint";
import type { SurfacePoint } from "#src/models/genshinAssets/fit/SurfacePoint";
import type { Vector } from "#src/models/shared/Vector";
import type { SceneMaterial } from "genshin-engine";

import { BuildingShaderProperty } from "#src/models/genshinAssets/fit/BuildingShaderProperty";
import { computeMeanTexel } from "#src/services/genshinAssets/fit/computeMeanTexel";
import { MIDNIGHT_UV, NONE, WHITE } from "#src/services/genshinAssets/fit/constants";
import { createCoverReader } from "#src/services/genshinAssets/fit/createCoverReader";
import { createTiling } from "#src/services/genshinAssets/fit/createTiling";
import { getChannelShare } from "#src/services/genshinAssets/fit/getChannelShare";
import { getCoverLayers } from "#src/services/genshinAssets/fit/getCoverLayers";
import { getMainColour } from "#src/services/genshinAssets/fit/getMainColour";
import { getSurfaceHeight } from "#src/services/genshinAssets/fit/getSurfaceHeight";
import { sampleLinearTexture } from "#src/services/genshinAssets/fit/sampleLinearTexture";
import { sampleSurfaceTexture } from "#src/services/genshinAssets/fit/sampleSurfaceTexture";
import { createDiffuseTint } from "#src/services/genshinAssets/palette/createDiffuseTint";
import { MAIN_COLOUR_PROPERTY, MAIN_TEXTURE_SLOT } from "#src/services/genshinAssets/shared/constants";
import { mapVector } from "#src/services/shared/mapVector";
import { takeOne } from "@esposter/shared";
import { MathUtils } from "three";

// The share of a room's light its window shows. Provisional: set so the Central Station's windows read as bright as the
// Reference's at night
const ROOM_LIGHT_SHARE = 0.4;
// The share of its colour a lamp's flame shows through its glass on the whole. The game's program fades it over the
// Lamp's radius by how far the line of sight passes from the flame, and a third is the mean of that over a disc
const FLAME_SHARE = 1 / 3;
// The most of a point its cover may hide for the paint under it to be what shows
const MAX_BARE_COVER_SHARE = 0.1;
const multiply = (first: Readonly<Vector>, second: Readonly<Vector>): Vector =>
  mapVector((channel) => takeOne(first, channel) * takeOne(second, channel));
// Where a point of a sheet's falls on it, and the quadrant it falls in, named as its tint is, by its column and its row
// From the top
const toSheet = (uv: readonly [number, number]): { quadrant: string; sheetUv: readonly [number, number] } => {
  const [column, row] = [uv[0] > 0 ? 1 : 0, uv[1] > 0 ? 0 : 1];
  const [u, v] = [uv[0] - Math.floor(uv[0]), uv[1] - Math.floor(uv[1])];
  return { quadrant: `${column}${row}`, sheetUv: [(column + u) / 2, (1 - row + v) / 2] };
};
// The names of the textures a part's material paints its surface with, by their exported files. A material with no
// Texture of its own, such as a window's, whose one texture is the dirt on it, is drawn in its main colour alone
export const getMaterialTextureNames = (material: SceneMaterial): MaterialTextureNames => {
  const { textures } = material;
  const layered = textures[BuildingShaderProperty.LayeredDiffuseTexture]?.name;
  const diffuse = textures[BuildingShaderProperty.DiffuseTexture]?.name;
  return {
    base: [layered, diffuse, textures[MAIN_TEXTURE_SLOT]?.name].find(Boolean),
    covers: getCoverLayers(material).map(({ layer }) => ({
      mask: textures[`${BuildingShaderProperty.DetailMask}${layer}`]?.name,
      texture: textures[`${BuildingShaderProperty.DiffuseTexture}${layer}`]?.name,
    })),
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
// Tint. Each layer over it, such as Snezhnaya's snow, covers the share the shader blends it at (`createCoverReader`). A
// Building's or a prop's shader draws all of that under the main colour too. A lamp glows where its mask's alpha says,
// Tinted by its own paint as far as its material says and only as its vertices are painted for it, and a window where
// No snow lies over it. Its own paint takes the tint the game's far models give that tile on this part, where they do
export const createMaterialPaintReader = (
  material: SceneMaterial,
  { base, covers = [], mask, room, roomTint }: MaterialTextures,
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
  const toTiled = createTiling(material);
  const coverReaders = getCoverLayers(material).map((coverLayer, index) =>
    createCoverReader(material, coverLayer, covers[index] ?? {}),
  );
  const mainColour = getMainColour(material);
  // What a material with no texture is painted in, white where the main colour is laid over the paint besides
  const plainColour: Vector = BuildingShaderProperty.DiffuseTint in colors ? WHITE : [red, green, blue];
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
  const roomTintColour = roomTint ? sampleLinearTexture(roomTint, MIDNIGHT_UV).colour : NONE;
  const roomColour = mapVector(
    (channel) =>
      takeOne(roomPictureColour, channel) *
      (takeOne(roomTintColour, channel) + (colors[BuildingShaderProperty.RoomColor]?.[channel] ?? 0) * roomLight) *
      (floats[BuildingShaderProperty.RoomBrightness] ?? 1),
  );
  const roomGlow = multiply(roomColour, [red, green, blue]);
  const emissionStrength =
    floats[isStatue ? BuildingShaderProperty.StatueEmissionStrength : BuildingShaderProperty.EmissionStrength] ?? 1;
  const isLamp = keywords.includes("ENABLE_LAMP_EMISSION");
  const [emissionColor, lampColor] = [BuildingShaderProperty.EmissionColor, BuildingShaderProperty.LampColor].map(
    (property) => colors[property] ?? [0, 0, 0, 0],
  );
  // What a lamp gives off at a point where its paint is the colour given. A lamp's own flame stands inside it, seen
  // Through its paint
  const getEmission = (paint: Readonly<Vector>, vertexColour: readonly number[]): Vector => {
    const share = emissionStrength * getChannelShare(vertexColour, floats[BuildingShaderProperty.EmissionChannel] ?? 0);
    return mapVector((channel) => {
      const own = takeOne(emissionColor ?? [], channel);
      const light = isLamp ? takeOne(paint, channel) * own + takeOne(lampColor ?? [], channel) * FLAME_SHARE : own;
      const tint = MathUtils.lerp(1, takeOne(paint, channel), floats[BuildingShaderProperty.EmissionPaintShare] ?? 0);
      return light * share * tint * takeOne(mainColour, channel);
    });
  };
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
  return (point) => {
    const { quadrant, sheetUv } = isSheet
      ? toSheet(point.uv)
      : { quadrant: "", sheetUv: isLayered ? point.uv : toTiled(point.uv) };
    let colour = mapVector((channel) => plainColour[channel] * opacity);
    if (base) {
      const baseSample = sampleLinearTexture(base, sheetUv);
      let tint = getDiffuseTint(baseSample.coverage);
      if (isSheet) tint = getSheetTint(quadrant, baseSample.coverage);
      else if (isLayered) tint = WHITE;
      else if (!(isDiffuse || BuildingShaderProperty.DiffuseTint in colors)) tint = [red, green, blue];
      colour = multiply(baseSample.colour, tint);
    }
    const tile = `${name}/${quadrant}`;
    const farTint = farTints[tile];
    if (farTint) colour = multiply(colour, farTint);
    const height = coverReaders.length > 0 ? getSurfaceHeight(mask, sheetUv) : 0;
    let bareShare = 1;
    for (const readCover of coverReaders) {
      const cover = readCover(point, colour, height);
      ({ colour } = cover);
      bareShare *= 1 - cover.share;
    }
    const shownTile = 1 - bareShare < MAX_BARE_COVER_SHARE ? tile : undefined;
    const shownColour = multiply(colour, mainColour);
    if (!isGlowing) return { colour: shownColour, glow: NONE, tile: shownTile };
    const maskShare = mask ? sampleSurfaceTexture(mask, sheetUv).coverage : 1;
    const light = isRoom ? roomGlow : getEmission(colour, point.vertexColour);
    const lightShare = isRoom ? maskShare * bareShare : maskShare;
    return { colour: shownColour, glow: mapVector((channel) => takeOne(light, channel) * lightShare), tile: shownTile };
  };
};
