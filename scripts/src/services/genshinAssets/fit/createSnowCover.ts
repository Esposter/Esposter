import type { SurfacePoint } from "#src/models/genshinAssets/fit/SurfacePoint";
import type { Vector } from "#src/models/shared/Vector";
import type { SceneMaterial } from "genshin-engine";

import { SnowCoverProperty } from "#src/models/genshinAssets/fit/SnowCoverProperty";
import { WHITE } from "#src/services/genshinAssets/fit/constants";
import { createCoverMaskReader } from "#src/services/genshinAssets/fit/createCoverMaskReader";
import { createHeightBlend } from "#src/services/genshinAssets/fit/createHeightBlend";
import { MAIN_COLOUR_PROPERTY } from "#src/services/genshinAssets/shared/constants";
import { mapVector } from "#src/services/shared/mapVector";
import { mixVectors } from "#src/services/shared/mixVectors";
import { MathUtils } from "three";

// The shader's own snow, in linear light
const SNOW_ALBEDO = 0.353;
// The ground's colour, which the game lays under the edge of a stone's snow from a map of the ground round the camera.
// Provisional: that map is drawn as the game runs, so the ground is taken to lie under snow
const GROUND_TINT: Vector = [SNOW_ALBEDO, SNOW_ALBEDO, SNOW_ALBEDO];
// The share of a point its snow hides. The shader scatters the snow's edge by dither, so what shows is the part of the
// Dither its cover passes
const getSnowShare = (cover: number): number => (cover < 1 ? MathUtils.clamp((cover - 1 / 2) / (1 - cover), 0, 1) : 1);
// Lays the snow of a stone's or an ice's material over what is under it at a point, as both their shaders end: on the
// Faces that look up, as far as the vertices' colour lets it, and by the height of the surface there, from 0 to 1. Its
// Material may tint what lies under the edge of the snow toward the ground
export const createSnowCover = ({
  colors,
  floats,
  keywords,
}: Pick<SceneMaterial, "colors" | "floats" | "keywords">): ((
  colour: Readonly<Vector>,
  point: SurfacePoint,
  height?: number,
) => Vector) => {
  const getColour = (name: string): Vector => {
    const [red, green, blue] = colors[name] ?? WHITE;
    return [red, green, blue];
  };
  const [coverTint, tint, uncoveredTint] = [
    getColour(SnowCoverProperty.CoverTint),
    getColour(MAIN_COLOUR_PROPERTY),
    getColour(SnowCoverProperty.UncoveredTint),
  ];
  const isGroundTinted = keywords.includes("ENABLE_TERRAIN_TINT_ON");
  const readCoverMask = createCoverMaskReader({ floats });
  const blendHeights = createHeightBlend({
    contrast: floats[SnowCoverProperty.HeightContrast] ?? 0,
    inversion: floats[SnowCoverProperty.HeightInversion] ?? 0,
    offset: floats[SnowCoverProperty.HeightOffset] ?? 0,
    spread: floats[SnowCoverProperty.HeightSpread] ?? 0,
  });
  return (colour, point, height) => {
    const cover = readCoverMask ? blendHeights(readCoverMask(point), height) : 0;
    const uncovered = mapVector((channel) => colour[channel] * uncoveredTint[channel]);
    const bare = isGroundTinted ? mixVectors(uncovered, GROUND_TINT, cover) : uncovered;
    const snowShare = getSnowShare(cover);
    return mapVector(
      (channel) => MathUtils.lerp(bare[channel], SNOW_ALBEDO * coverTint[channel], snowShare) * tint[channel],
    );
  };
};
