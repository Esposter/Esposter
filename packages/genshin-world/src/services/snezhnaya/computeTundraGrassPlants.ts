import type { TundraGrassGround } from "#src/models/snezhnaya/TundraGrassGround";

import { placeTilePlants } from "#src/services/shared/placeTilePlants";
import { scatterTilePoints } from "#src/services/shared/scatterTilePoints";
import {
  TUNDRA_GRASS_CANDIDATE_COUNT,
  TUNDRA_GRASS_MAX_GRASS,
  TUNDRA_GRASS_MAX_SIZE,
  TUNDRA_GRASS_MIN_GRASS,
  TUNDRA_GRASS_MIN_SIZE,
  TUNDRA_GRASS_MIN_SNOW,
  TUNDRA_GRASS_SPACING,
} from "#src/services/snezhnaya/constants";
import { GroundLayer } from "genshin-engine/terrainWorker";
import { MathUtils } from "three";

// The tundra grass on one finest tile, scattered over its square where snow lies over grass: the snow covers the
// Ground and the grass shows through it in tufts, so a point takes grass only while its grass share stays under a
// Meadow's. The tile's key seeds it, so the same tile always grows the same tufts, each turned and sized at random
export const computeTundraGrassPlants = (
  key: number,
  size: number,
  { getHeight, getWeights, waterLevel }: TundraGrassGround,
): Float32Array => {
  const points = scatterTilePoints({
    candidateCount: TUNDRA_GRASS_CANDIDATE_COUNT,
    checkIsGround: (height, worldX, worldZ) => {
      const weights = getWeights(height, worldX, worldZ);
      return (
        weights[GroundLayer.Snow] >= TUNDRA_GRASS_MIN_SNOW &&
        weights[GroundLayer.Grass] >= TUNDRA_GRASS_MIN_GRASS &&
        weights[GroundLayer.Grass] <= TUNDRA_GRASS_MAX_GRASS
      );
    },
    getHeight,
    key,
    size,
    spacing: TUNDRA_GRASS_SPACING,
    waterLevel,
  });
  return placeTilePlants({
    drawPlant: (_plantIndex, random) => MathUtils.lerp(TUNDRA_GRASS_MIN_SIZE, TUNDRA_GRASS_MAX_SIZE, random()),
    getHeight,
    key,
    points,
    size,
  });
};
