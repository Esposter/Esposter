import type { SurfacePaint } from "#src/models/genshinAssets/fit/SurfacePaint";
import type { SurfacePoint } from "#src/models/genshinAssets/fit/SurfacePoint";
import type { TerrainTextures } from "#src/models/genshinAssets/fit/TerrainTextures";
import type { Texture } from "#src/models/genshinAssets/fit/Texture";
import type { Vector } from "#src/models/shared/Vector";
import type { SceneMaterial } from "genshin-engine";

import { TerrainShaderProperty } from "#src/models/genshinAssets/fit/TerrainShaderProperty";
import { computeMeanTexel } from "#src/services/genshinAssets/fit/computeMeanTexel";
import { WHITE } from "#src/services/genshinAssets/fit/constants";
import { sampleSurfaceTexture } from "#src/services/genshinAssets/fit/sampleSurfaceTexture";
import { BYTE } from "#src/services/shared/constants";
import { mapVector } from "#src/services/shared/mapVector";
import { mixVectors } from "#src/services/shared/mixVectors";
import { takeOne } from "@esposter/shared";

// The shader's layers, each by its texture, its own tint and how far the tint map colours it
export const TERRAIN_LAYERS = [
  { texture: "_Albedo1", tint: "_Tint1", tintShare: "_UseTint1" },
  { texture: "_Albedo2", tint: "_Tint2", tintShare: "_UseTint2" },
  { texture: "_Albedo3", tint: "_Tint3", tintShare: "_UseTint3" },
] as const;
// A layer lies nowhere the splat map holds less of it than this
const MIN_SPLAT = 0.001;
// How far a layer's share lifts its height, and how far under the highest a layer still shows
const SPLAT_LIFT = 1.2;
const BLEND_DEPTH = 0.2;
const NONE: Vector = [0, 0, 0];
// A texture saved in linear light, as the splat and tint maps are, at a point
const readLinear = (texture: Texture, uv: SurfacePoint["uv"]): Vector => {
  const { colour } = sampleSurfaceTexture(texture, uv);
  return mapVector((channel) => colour[channel] / BYTE);
};
// What the terrain mesh shader's material draws at a point of a ledge, as the program the game compiles for it computes
// It. The splat map says how much of each layer lies at a point, each layer's alpha how high it stands, and the highest
// Ones show. Each is tinted by its own colour, and by the tint map as far as it asks. A layer is tiled every few
// Metres, so it is read as its mean. The colour the weather gives the snow is not read
export const createTerrainPaintReader = (
  { colors, floats }: SceneMaterial,
  { layers, splat, tint }: TerrainTextures,
): ((point: SurfacePoint) => SurfacePaint) => {
  const tintGain = floats[TerrainShaderProperty.TintGain] ?? 1;
  const readLayers = TERRAIN_LAYERS.map((layer, index) => {
    const texture = layers[index];
    const [red, green, blue] = colors[layer.tint] ?? WHITE;
    const own: Vector = [red, green, blue];
    return {
      mean: texture ? computeMeanTexel(texture) : { colour: NONE, coverage: 0 },
      own,
      tintShare: floats[layer.tintShare] ?? 0,
    };
  });
  return ({ uv }) => {
    const shares = splat ? readLinear(splat, uv) : NONE;
    const mapTint = tint ? readLinear(tint, uv) : WHITE;
    const heights = readLayers.map(({ mean }, index) => {
      const share = takeOne(shares, index);
      return share > MIN_SPLAT ? mean.coverage + SPLAT_LIFT * share : 0;
    });
    const floor = Math.max(...heights) - BLEND_DEPTH;
    const weights = heights.map((height) => Math.max(0, height - floor));
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    const tinted = readLayers.map(({ mean, own, tintShare }) => {
      const laid = mixVectors(
        own,
        mapVector((channel) => own[channel] * mapTint[channel] * tintGain),
        tintShare,
      );
      return mapVector((channel) => mean.colour[channel] * laid[channel]);
    });
    return {
      colour: mapVector((channel) =>
        tinted.reduce((sum, colour, index) => sum + (colour[channel] * takeOne(weights, index)) / total, 0),
      ),
      glow: NONE,
    };
  };
};
